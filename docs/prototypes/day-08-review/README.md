# Ngày 8 · Review + áp dụng vào code

**Lăng kính:** chỉ review bản **đã chốt trong `../done/`** — không review bản nháp. Bản nháp là để thử; `done/` mới là
thứ đáng đưa vào app.

**Baseline review:** V3 của ngày 3 (`../day-03-states_V3/`, 51 state). Một cụm `done/` chỉ được coi là sẵn sàng khi
đã port đủ state V3 của cụm đó; nếu chưa, ghi rõ **cần port V3 trước** thay vì đánh giá bản cũ.

**Đọc trước:** `../decisions/day-08.json` (3 câu: `pick` · `apply` · `cadence`) · `../done/*/DECISION.md` ·
`../day-03-states_V3/README.md` + `<cụm>/notes.md` (baseline 51 state) ·
`../day-07-continuity/continuity.md` · `shell.md`, `states.md`, `motion.md`, `roles.md`, `devices.md` của các ngày ·
code thật (chỉ đọc) `src/`, `ios/`.

**Nộp:**

- `review.md` — bảng: cụm · trạng thái (sẵn sàng / cần sửa / bỏ) · file sẽ chạm · rủi ro · thứ tự. Mỗi mục "sẵn sàng"
  phải trỏ tới một folder cụ thể trong `done/`.
- `APPLY.discord.md` — **một** khối copy-paste cho cụm owner chọn ở câu `pick`: file:line, test phải chạy, cách
  rollback (sau một switch — `.claude/notes/30`), và điều **không** được đổi.
- `notes.md` — quy trình 7 ngày học được gì, vòng sau nên đổi gì (một trang, không lan man).

**Xong khi:** mỗi đề xuất "Có" chỉ ra được file thật sẽ sửa; không mục nào chỉ là "làm đẹp hơn"; APPLY prompt dán vào
một phiên mới là chạy được, không cần hỏi lại.
