-- Run ONCE in Supabase > SQL Editor (safe to re-run)

-- 1) New columns for the panel style + emoji icon
alter table public.blocks add column if not exists icon  text default '';
alter table public.blocks add column if not exists style text not null default 'card';

-- 2) Put the existing Vision / Mission on the About page as editable panels
insert into public.blocks (page, size, style, icon, title, title_si, body, body_si, sort_order)
select * from (values
 ('about','m','panel','🎯','Our Vision','අපගේ දැක්ම',
  'To become a leading centre for mechanical engineering education, producing competent and innovative professionals.','',0),
 ('about','m','panel','⚙️','Our Mission','අපගේ මෙහෙවර',
  'To provide quality technical education and practical training while developing the knowledge, skills, and attitudes needed for successful careers in the engineering field.','',1)
) as v(page,size,style,icon,title,title_si,body,body_si,sort_order)
where not exists (select 1 from public.blocks where page = 'about' and style = 'panel');

notify pgrst, 'reload schema';
