insert into public.holiday_dates (
  country_code,
  holiday_date,
  slug,
  local_name,
  english_name,
  category
)
values
  ('VN', '2026-01-01', 'new-year', 'Tết Dương lịch', 'New Year''s Day', 'public'),
  ('VN', '2026-02-14', 'valentines-day', 'Ngày Lễ Tình Nhân', 'Valentine''s Day', 'romantic'),
  ('VN', '2026-03-08', 'international-womens-day', 'Ngày Quốc tế Phụ nữ', 'International Women''s Day', 'cultural'),
  ('VN', '2026-04-30', 'reunification-day', 'Ngày Giải phóng miền Nam', 'Reunification Day', 'public'),
  ('VN', '2026-05-01', 'labour-day', 'Ngày Quốc tế Lao động', 'International Workers'' Day', 'public'),
  ('VN', '2026-06-28', 'vietnamese-family-day', 'Ngày Gia đình Việt Nam', 'Vietnamese Family Day', 'cultural'),
  ('VN', '2026-09-02', 'national-day', 'Quốc khánh Việt Nam', 'National Day', 'public'),
  ('VN', '2026-10-20', 'vietnamese-womens-day', 'Ngày Phụ nữ Việt Nam', 'Vietnamese Women''s Day', 'cultural'),
  ('VN', '2027-01-01', 'new-year', 'Tết Dương lịch', 'New Year''s Day', 'public'),
  ('VN', '2027-02-14', 'valentines-day', 'Ngày Lễ Tình Nhân', 'Valentine''s Day', 'romantic'),
  ('VN', '2027-03-08', 'international-womens-day', 'Ngày Quốc tế Phụ nữ', 'International Women''s Day', 'cultural'),
  ('VN', '2027-04-30', 'reunification-day', 'Ngày Giải phóng miền Nam', 'Reunification Day', 'public'),
  ('VN', '2027-05-01', 'labour-day', 'Ngày Quốc tế Lao động', 'International Workers'' Day', 'public'),
  ('VN', '2027-06-28', 'vietnamese-family-day', 'Ngày Gia đình Việt Nam', 'Vietnamese Family Day', 'cultural'),
  ('VN', '2027-09-02', 'national-day', 'Quốc khánh Việt Nam', 'National Day', 'public'),
  ('VN', '2027-10-20', 'vietnamese-womens-day', 'Ngày Phụ nữ Việt Nam', 'Vietnamese Women''s Day', 'cultural')
on conflict (country_code, holiday_date, slug) do update
set
  local_name = excluded.local_name,
  english_name = excluded.english_name,
  category = excluded.category;
