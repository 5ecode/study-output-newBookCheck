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
      // ISBNの重複を調べて該当する書籍のindexを取得
      const existingIndex = newBook.isbn
        ? books.value.findIndex(book => book.isbn === newBook.isbn)
        : -1;

      // ISBNが重複しなければ新しい書籍を追加
      if (existingIndex === -1) {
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

        isUpdated = true;
        continue;
      }

      // ISBNが重複している場合はその書籍を取得
      const existingBook = books.value[existingIndex];

      // キーワードIDを重複させずに統合
      const keywordIds = [...new Set([
        ...(existingBook.keywordIds ?? []),
        ...newBook.keywordIds,
      ])];

      // キーワードIDが追加されているか
      const isKeywordUpdated = keywordIds.length !== (existingBook.keywordIds ?? []).length;
      // 画像や発売日に差異があるか
      const isBookUpdated = existingBook.salesDate !== newBook.salesDate || existingBook.imageUrl !== newBook.imageUrl;

      // 既存の書籍情報を更新
      if (isKeywordUpdated || isBookUpdated) {
        books.value[existingIndex] = {
          ...existingBook,
          ...newBook,
          id: existingBook.id,
          state: existingBook.state,
          keywordIds,
        };

        isUpdated = true;
      }
    }

    // 追加・更新があれば
    if (isUpdated) {
      // 最新情報を保存
      saveToStorage();
      hasNewBookUpdate.value = true;

      // 保存した最新情報を読み込む
      loadFromStorage();
    }
  }

  return { books, loadFromStorage, saveToStorage, addNewBooks, hasNewBookUpdate };
});
