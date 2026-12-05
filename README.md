# CCNA 200-301 Practice & Exam — Pearson VUE Mode

Ứng dụng web ôn thi **Cisco CCNA 200-301** theo phong cách giao diện phòng thi **Pearson VUE**, tổng hợp **633 câu hỏi duy nhất** chia theo 6 Domain & 21 Topic chuẩn Cisco, kèm giải thích chi tiết bằng tiếng Việt, lệnh CLI và link tham khảo chính thức.

## Tính năng chính
- **Dashboard & Bộ lọc:** Thống kê tiến độ theo 6 Domain (`20% / 20% / 25% / 10% / 15% / 10%`) và từng Topic con.
- **Luyện tập (Practice Mode):** Hiện đáp án ngay, giải thích từng lựa chọn, tham chiếu Cisco Docs, ghi chú cá nhân (`localStorage`), Subnet Calculator tích hợp & xem ảnh gốc VCE.
- **Thi thử Pearson VUE (Exam Mode):** 100 câu / 120 phút phân bổ theo tỷ trọng, `Flag for Review`, `Review Screen` 100 ô, chấm điểm thang 1000.
- **Kiến thức (Knowledge Hub):** Lý thuyết trọng tâm 6 Domain + 4 bảng Cheat Sheet (Subnetting, AD, TCP/UDP Ports, Syslog & STP).
- **Ôn sai & Tìm kiếm:** Sổ tay câu sai, Flashcard, tìm kiếm toàn văn, Export/Import tiến độ JSON.

## Chạy local
```bash
npm install
npm run dev
```

## Deploy lên GitHub Pages
Repo đã tích hợp sẵn `.github/workflows/deploy.yml`. Sau khi push lên nhánh `main`, vào **Settings → Pages → Build and deployment → Source: GitHub Actions** là web tự động build và chạy online.
