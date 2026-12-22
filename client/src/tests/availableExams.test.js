import { expect, it, vi } from 'vitest';
import { loadAvailableExams } from '../api/availableExams';
import apiClient from '../api/client';
import { matchesSearch } from '../utils/search';

it('includes matching exams after page one and avoids duplicates when pages overlap', async () => {
  const first = { id: 'a', title: 'Physics' };
  const second = { id: 'b', title: 'Biology' };
  const get = vi.spyOn(apiClient, 'get')
    .mockResolvedValueOnce({ data: { data: [first], meta: { totalPages: 2, hasNextPage: true } } })
    .mockResolvedValueOnce({ data: { data: [first, second], meta: { totalPages: 2, hasNextPage: false } } });
  try {
    const exams = await loadAvailableExams({});
    expect(get).toHaveBeenCalledTimes(2);
    expect(get.mock.calls[1][1].params.page).toBe(2);
    expect(exams).toEqual([first, second]);
    expect(exams.filter((item) => matchesSearch(item.title, 'biolgy'))).toEqual([second]);
  } finally {
    get.mockRestore();
  }
});
