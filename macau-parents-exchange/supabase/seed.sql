-- 澳門爸媽二手衫免費交流 — 示範資料（12 件免費衫仔）
-- 用法：先喺網站註冊一個帳戶（嗰個就係示範物主），再去 Supabase Dashboard > SQL Editor 貼上呢段再按 Run。
-- 下面嘅 SQL 會自動用你帳戶入面第一個註冊用戶做物主；如果未註冊過任何用戶，會顯示提示而唔插入。
-- 圖片用 picsum.photos 穩定連結（按 seed 固定出圖，唔會過期）。

do $$
declare
  demo_owner uuid;
begin
  select id into demo_owner from auth.users order by created_at asc limit 1;

  if demo_owner is null then
    raise notice '未搵到任何註冊用戶：請先喺網站註冊一個帳戶，再重新執行 seed.sql。';
    return;
  end if;

  insert into public.items
    (owner_id, owner_name, title, category, size, district, pickup_place, description, condition, image_url)
  values
    (demo_owner, '陳媽媽', '女童粉紅碎花連身裙', '女童', '110cm（3-4歲）', '澳門半島', '三盞燈附近', '囡囡著咗兩次咋，洗乾淨晒，裙擺有小花邊，影相好靚。', '九成新', 'https://picsum.photos/seed/macau-dress-pink/600/800'),
    (demo_owner, '何爸爸', '男童藍色牛仔外套', '男童', '120cm（5歲）', '氹仔', '氹仔中央公園', '阿仔大得快，著唔落，牛仔布好挺身，秋天啱著。', '八成新', 'https://picsum.photos/seed/macau-jacket-blue/600/750'),
    (demo_owner, '林媽媽', '嬰兒純棉包被（黃色小鴨）', '0-12個月', '0-6個月', '澳門半島', '祐漢街市門口', 'BB 出世嗰陣收到，全棉好軟，洗過晒，無敏感。', '九成新', 'https://picsum.photos/seed/macau-blanket-duck/600/700'),
    (demo_owner, '梁媽媽', '培正小學夏季校服（上衣＋短褲）', '校服', '130cm', '路環', '路環市政街市', '小朋友轉校，校服仲好新，校徽齊全。', '九成新', 'https://picsum.photos/seed/macau-uniform/600/800'),
    (demo_owner, '吳媽媽', '女童白色蕾絲公主裙', '女童', '100cm（2-3歲）', '氹仔', '澳門大學附近', '生日派對著過一次，蕾絲唔拮肉，啱影生日相。', '九成新', 'https://picsum.photos/seed/macau-princess-white/600/850'),
    (demo_owner, '張爸爸', '男童運動套裝（灰色）', '男童', '110cm（4歲）', '澳門半島', '塔石廣場', '踢波著好舒服，膝頭位無爛，洗完唔縮水。', '八成新', 'https://picsum.photos/seed/macau-sport-grey/600/720'),
    (demo_owner, '劉媽媽', '嬰兒連身衣 3 件套', '0-12個月', '6-9個月', '氹仔', '氹仔花城公園', '三件都係純棉，按扣無生鏽，BB 換季清櫃。', '九成新', 'https://picsum.photos/seed/macau-baby-onesie/600/780'),
    (demo_owner, '鄭媽媽', '媽媽碎花雪紡上衣', '媽媽', 'M 碼', '澳門半島', '新馬路附近', '買咗著過兩次，生完之後碼數唔啱，送俾有緣媽媽。', '九成新', 'https://picsum.photos/seed/macau-mum-blouse/600/800'),
    (demo_owner, '黃爸爸', '爸爸間條 Polo 恤', '爸爸', 'L 碼', '路環', '黑沙海灘停車場', '公司制服以外嘅便服，著過幾次，間條好精神。', '八成新', 'https://picsum.photos/seed/macau-dad-polo/600/750'),
    (demo_owner, '李媽媽', '幼兒雨褸（黃色小鴨）', '1-2歲', '90cm（1-2歲）', '澳門半島', '大三巴附近', '落雨天必備，帽有得收，BB 著住去街唔怕濕。', '八成新', 'https://picsum.photos/seed/macau-raincoat/600/820'),
    (demo_owner, '高媽媽', '女童針織冷衫（粉藍）', '2-4歲', '100cm（3歲）', '氹仔', '官也街', '冬天著好暖，針織唔起毛粒，洗過好多次都仲好靚。', '八成新', 'https://picsum.photos/seed/macau-knit-blue/600/800'),
    (demo_owner, '莫爸爸', '男童牛仔褲（深藍）', '2-4歲', '110cm（4歲）', '路環', '路環圖書館門口', '褲頭有得調較鬆緊，阿仔著咗一個冬天，大得快先送出。', '八成新', 'https://picsum.photos/seed/macau-jeans-kid/600/760')
  on conflict do nothing;

  raise notice '已插入 12 件示範衫仔，物主：%', demo_owner;
end $$;
