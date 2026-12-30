import assert from 'node:assert/strict';
import {afterEach, beforeEach, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;
beforeEach(async () => { app = await startTestServer(); });
afterEach(async () => { await app.stop(); });

test('GET lọc đúng chủ lịch và sắp ngày tăng dần', async () => {
  const owner = 'Linh';
  for (const date of ['2099-01-03', '2099-01-01']) {
    assert.equal((await app.book({date, owner})).status, 201);
  }
  const {status, body} = await app.api('/api/bookings?owner=Linh');
  assert.equal(status, 200);
  assert.deepEqual(body.map(row => [row.owner, row.date, row.roomName]), [
    ['Linh', '2099-01-01', 'Phòng Sen'],
    ['Linh', '2099-01-03', 'Phòng Sen'],
  ]);
});

test('POST từ chối số tuần ngoài 2–12 hoặc không nguyên, không ghi lịch', async () => {
  const before = await app.listBookings();
  for (const weeks of [1, 2.5, 13]) {
    assert.deepEqual(await app.book({repeatWeekly: true, weeks}), {
      status: 400, body: {error: 'Số tuần lặp phải là số nguyên từ 2 đến 12'},
    });
  }
  assert.deepEqual(await app.listBookings(), before);
});

test('POST skipConflicts chỉ lưu hai tuần trống cùng mã chuỗi', async () => {
  assert.equal((await app.book({date: '2099-04-08', title: 'Lịch chặn'})).status, 201);
  const {status, body} = await app.book({
    date: '2099-04-01', title: 'Giao ban', repeatWeekly: true, weeks: 3, skipConflicts: true,
  });
  const dates = ['2099-04-01', '2099-04-15'];
  assert.equal(status, 201);
  assert.ok(body.seriesId);
  assert.deepEqual(body, {ok: true, createdCount: 2, seriesId: body.seriesId, dates});
  const rows = (await app.listBookings()).filter(row => row.date.startsWith('2099-04'));
  assert.deepEqual(rows.map(row => [row.date, row.title, row.seriesId, row.status]), [
    [dates[0], 'Giao ban', body.seriesId, 'booked'],
    ['2099-04-08', 'Lịch chặn', null, 'booked'],
    [dates[1], 'Giao ban', body.seriesId, 'booked'],
  ]);
});

test('PATCH following hủy từ buổi được chọn, giữ nguyên buổi trước', async () => {
  const created = await app.book({date: '2099-05-01', repeatWeekly: true, weeks: 3});
  assert.equal(created.status, 201);
  const series = async () => (await app.listBookings()).filter(row => row.seriesId === created.body.seriesId);
  const [first, middle, last] = await series();
  const result = await app.api(`/api/bookings/${middle.id}/cancel`, 'PATCH', {scope: 'following'});
  assert.deepEqual(result, {
    status: 200,
    body: {ok: true, id: middle.id, status: 'cancelled', cancelledIds: [middle.id, last.id]},
  });
  assert.deepEqual(await series(), [first, {...middle, status: 'cancelled'}, {...last, status: 'cancelled'}]);
});
