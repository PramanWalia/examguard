import apiClient, { unwrap, unwrapMeta } from './client';

// The tabs, counts, and typo-tolerant search operate on the student's whole list.
export const loadAvailableExams = async ({ signal }) => {
  const exams = new Map();
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    const response = await apiClient.get('/exams/available', {
      params: { scope: 'all', limit: 100, page },
      signal,
    });
    for (const exam of unwrap(response) || []) exams.set(exam.id, exam);
    const meta = unwrapMeta(response);
    if (page === 1 && Number.isSafeInteger(meta?.totalPages)) lastPage = meta.totalPages;
    if (meta?.hasNextPage === false) break;
  }
  return [...exams.values()];
};
