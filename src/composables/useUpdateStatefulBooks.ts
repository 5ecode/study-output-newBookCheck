// src/composables/useUpdateStatefulBooks.ts
import { useBookShelfStore } from '../stores/BookShelfStore';
import { useNewBooksStore } from '../stores/NewBooksStore';
import { useStatefullBooksStore } from '../stores/StatefulBooksStore';
import { useWishlistStore } from '../stores/WishlistStore';
import { formatDate } from '../utils/formatDate';
import { parseLocalDate } from '../utils/parseLocalDate';
import { getDaysAgo } from '../utils/getDaysAgo';
import { isAlreadyAdded } from '../utils/isAlreadyAdded';
import { sortByReleaseDate } from '../utils/sortByReleaseDate';
import type { BookWithId } from '../types/common';

/* 状態付き書籍情報の更新
-------------------------------------------- */
export function useUpdateStatefulBooks(isOnceADayTask: boolean) {
  const useNewBooks = useNewBooksStore();
  const useStatefull = useStatefullBooksStore();
  const useBookShelf = useBookShelfStore();
  const useWishlist = useWishlistStore();

  const newBooks = useNewBooks.books;
  const statefulBooks = useStatefull.books;

  // 新刊情報と状態付き書籍情報をマージ
  const merged = newBooks.map((book) => {
    const existing = statefulBooks.find((b) => b.isbn === book.isbn);
    return existing
      ? { ...book, state: existing.state }
      : { ...book, state: null };
  });

  if (isOnceADayTask) {
    let bookShelfUpdate = false;
    const today = parseLocalDate(formatDate(new Date()));
    const filtered: BookWithId[] = [];

    // 3か月（90日）前の日付を計算
    const ninetyDaysAgo = getDaysAgo(90);

    // マージした書籍情報をループして状態を更新
    for (const book of merged) {
      // 予約済 → 発売日を過ぎたら購入済に変更
      if (book.state === 'ordered' && parseLocalDate(book.date) <= today) {
        book.state = 'bought';

        // 本棚に追加されていなければ追加して発売日順にソート
        if (!useBookShelf.books.some((b) => b.isbn === book.isbn)) {
          useBookShelf.books.push({ ...book });
          useBookShelf.books = sortByReleaseDate(useBookShelf.books);
          bookShelfUpdate = true;
        }
      }

      // 発売から3か月（90日）以内の本だけ残す
      if (parseLocalDate(book.date) > ninetyDaysAgo) {
        filtered.push(book);
      }
    }

    // 本棚が更新されたら保存
    if (bookShelfUpdate) {
      useBookShelf.saveToStorage();
    }

    // 発売日順にソート
    const sortedDates = filtered.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    // 状態付き書籍更新
    useStatefull.books = sortedDates;
    useStatefull.saveToStorage();
  } else {
    // 本棚、保留リストにある書籍は状態を反映
    const addStateIfValid: BookWithId[] = merged.map((book) => {
      if (isAlreadyAdded(book, useBookShelf.books)) {
        return { ...book, state: 'bought' };
      } else if (isAlreadyAdded(book, useWishlist.books)) {
        return { ...book, state: 'pending' };
      } else {
        return book;
      }
    });

    // 発売日順にソート
    const sortedDates = addStateIfValid.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    // 状態付き書籍更新
    useStatefull.books = sortedDates;
    useStatefull.saveToStorage();
  }
}
