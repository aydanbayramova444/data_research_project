# LRU Cache — təqdimat qeydləri (Aydan üçün)

## Fayllar (təhvil verilən)
- `index.html` — səhifə (12 slayd)
- `style.css` — dizayn
- `script.js` — naviqasiya + interaktiv hissələr
- `lru_cache.py` — Python kodu (`python3 lru_cache.py` ilə işə sal)

## PDF-dəki 8 tələb → slayd
| Tələb | Slayd |
|---|---|
| 1. The problem + gündəlik nümunə | 2 (masa və 4 kitab) |
| 2. How it works + diaqram | 3, 4 |
| 3. Step-by-step (5–10 element) | 5 (8 sorğu, Next/Previous) |
| 4. Interactive element | 6 (səhifə sorğusu: hit / miss / eviction) |
| 5. Python kodu + input/output | 7 |
| 6. Complexity (best/avg/worst + niyə) | 8 |
| 7. Müqayisə + real istifadə | 9, 10 |
| 8. Quiz (5 sual) + mənbələr (≥3, dərslik daxil) | 11, 12 |

## 7–10 dəqiqəlik plan
1. Slayd 1–2 (1 dəq): cache nədir, masa nümunəsi.
2. Slayd 3–4 (2 dəq): dict tapır, doubly linked list sıralayır.
3. Slayd 5 (2 dəq): Next ilə 4-cü addımı (A hit) və 5-ci addımı (B evict) göstər.
4. Slayd 6 (1.5 dəq): bir neçə səhifə klikə, sonra "⚡ 10 random".
5. Slayd 7–8 (2 dəq): `_remove`, `_add_front`, niyə O(1).
6. Slayd 9–12 (1.5 dəq): müqayisə, real istifadə, quiz, mənbələr.

## Gözlənilən suallar
- **Niyə singly linked list yox?** Node-u silmək üçün əvvəlki node lazımdır; `prev` olmasa onu tapmaq O(n).
- **Niyə head/tail sentinel?** Boş list və kənar hallar üçün `if` yazmağa ehtiyac qalmır.
- **Worst case niyə O(n)?** Bütün açarlar eyni hash bucket-ə düşsə dict axtarışı xətti olur. Praktikada nadirdir.
- **Python-da hazırı var?** `functools.lru_cache` və `collections.OrderedDict`.

## Vacib qayda
PDF deyir: AI ilə yazılan kod şərhdə qeyd olunmalıdır və hər sətri izah edə bilməlisən. Kodda `# AI-assisted` qeydləri var. Təqdimatdan əvvəl `lru_cache.py`-ı sətir-sətir oxu.

## Public link (GitHub Pages)
1. GitHub-da yeni repo yarat, məs. `lru-cache`.
2. Bu qovluqdakı 4 faylı yüklə.
3. Settings → Pages → Branch: `main` / root → Save.
4. Link: `https://<istifadəçi-adın>.github.io/lru-cache/`
