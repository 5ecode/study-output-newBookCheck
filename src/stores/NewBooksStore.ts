// src/stores/NewBooksStore.ts
import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { useStorageHelper } from '../composables/useStorageHelper';
import type { BookData, BookWithId } from '../types/common';

export const useNewBooksStore = defineStore('new', () => {
  const storageKey = 'new-books';
  const books = ref<BookWithId[]>([]);
  const hasNewBookUpdate = ref(false);
  const {
    loadFromStorage,
    saveToStorage,
  } = useStorageHelper(storageKey,books);

  // リストID
  const nextId = computed((): number => {
    if (books.value.length === 0) return 1;
    return Math.max(...books.value.map(book => book.id)) + 1;
  });

  // 書籍を追加
  function addNewBooks(newBooks: BookData[]) {
    let isUpdated = false;
    for (const newBook of newBooks) {
      const sameBookIndex = books.value.findIndex(book => book.title === newBook.title && book.author === newBook.author);

      if (newBook.isbn) {
        const existingIndex = books.value.findIndex(book => book.isbn === newBook.isbn);
        if (existingIndex !== -1) {
          isUpdated = existingBookUpdate(newBook, existingIndex) || isUpdated;
        } else {
          if (sameBookIndex !== -1 && !books.value[sameBookIndex].isbn) {
            // 書籍名・著者名が一致＆既存ISBNが空
            isUpdated = existingBookUpdate(newBook, sameBookIndex) || isUpdated;
          } else {
            isUpdated = addBook(newBook) || isUpdated;
          }
        }
      } else {
        if (sameBookIndex !== -1) {
          isUpdated = existingBookUpdate(newBook, sameBookIndex) || isUpdated;
        } else {
          isUpdated = addBook(newBook) || isUpdated;
        }
      }
    }

    // 追加・更新があれば
    if (isUpdated) {
      saveToStorage();
      loadFromStorage();
    }
  }

  // 書籍を追加
  function addBook (newBook:BookData) {
    books.value.push({
      id: nextId.value,
      title: newBook.title,
      author: newBook.author,
      salesDate: newBook.salesDate,
      itemUrl: newBook.itemUrl,
      imageUrl: newBook.imageUrl,
      date: newBook.date,
      isbn: newBook.isbn,
      state: null,
      size: newBook.size,
      keywordIds: newBook.keywordIds,
    });

    return true;
  }

  // 既存の書籍を更新
  function existingBookUpdate (newBook:BookData, existingBookIndex:number) {
    // 重複している書籍を取得
    const existingBook = books.value[existingBookIndex];

    // キーワードIDを重複させずに統合
    const keywordIds = [...new Set([
      ...(existingBook.keywordIds ?? []),
      ...newBook.keywordIds,
    ])];

    // 既存のISBNが空で、新しいISBNで上書き可能か
    const isIsbnUpdated = !existingBook.isbn && !!newBook.isbn;

    // キーワードIDが追加されているか
    const isKeywordUpdated = keywordIds.length !== (existingBook.keywordIds ?? []).length;

    // 画像や発売日に差異があるか
    const isBookUpdated = existingBook.salesDate !== newBook.salesDate || existingBook.imageUrl !== newBook.imageUrl;

    if (!isKeywordUpdated && !isBookUpdated && !isIsbnUpdated) {
      return false;
    }

    // 差異があれば既存の書籍情報を更新
    books.value[existingBookIndex] = {
      ...existingBook,
      ...newBook,
      id: existingBook.id,
      isbn: newBook.isbn || existingBook.isbn,
      state: existingBook.state,
      keywordIds,
    };

    return true;
  }

  return { books, loadFromStorage, saveToStorage, addNewBooks, hasNewBookUpdate };
});
