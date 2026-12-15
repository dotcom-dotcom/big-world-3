# LEGENDS OF THE ETERNAL DECK — Anime Artwork Production Brief v1

**Status:** Approved direction / production brief draft  
**Owner:** Product Owner  
**Art direction:** Anime fantasy, high-detail game illustration  
**Budget:** Zero-cost workflow only  
**Scope:** Full 70-card catalogue  
**Target:** 70 distinct illustrations, consistent visual language, ready for card-frame integration

## 1. Production goal

Create a cohesive anime-fantasy card-art set for all 70 cards in `src/data/cardCatalogue.ts`. The illustration must communicate the card's actual gameplay action at a glance. **ABSOLUTE RULE: every illustration is 100% non-human and non-humanoid.** Use environmental scenes, autonomous weapons, magical phenomena, defensive constructs, artifacts, non-humanoid beasts, flora, terrain, and abstract magical structures only.

## 2. Zero-budget production workflow

1. **Inventory lock:** Use the 70 canonical card IDs in the runtime catalogue. Never rename IDs to match image filenames.
2. **Style calibration:** Generate 4–6 test images across different card types and elements. Select one visual direction before mass generation.
3. **Batch generation:** Work in batches of 7–10 cards. Keep one prompt template, one aspect ratio, and one rendering model/settings family per batch where possible.
4. **Art QA:** Review every image against the checklist in section 8. Regenerate failures before moving to the next batch.
5. **Asset preparation:** Crop/export consistent portrait assets; remove text, logos, watermarks, borders, and UI from the image itself.
6. **Integration:** Save assets under `public/art/cards/` using the exact card ID, e.g. `fire-ember-slash.webp`. Update `CardArtwork.tsx` mapping only after files exist.
7. **Release check:** Verify all 70 IDs resolve to a real image, no broken paths, no accidental duplicates, and no placeholder remains for completed cards.

### Suggested no-cost tool chain

- **Primary generation:** use a free-tier image generator available to the team (e.g. Bing Image Creator or Leonardo AI free tier, subject to current limits and terms).
- **Prompt / art direction / QA:** ChatGPT prepares prompts, checks visual consistency, and flags mismatches.
- **Human-in-the-loop:** Product Owner approves the style sample and final batches.
- **Integration:** Antigravity or the assigned repo implementer adds approved assets to the repository.

Free-tier quotas and commercial-use permissions can change. Before publishing, verify the selected provider's current terms for game/commercial use. Do not bypass paywalls, quotas, or usage limits.

## 3. Global art bible

### Visual identity
- Anime fantasy collectible-card illustration; polished, expressive, cinematic.
- Strong readable silhouette and one unmistakable focal subject.
- Painterly anime rendering with controlled linework, refined materials, dramatic but disciplined lighting.
- Rich elemental atmosphere without excessive particles, random glow, or noisy micro-detail.
- Every card should look like it belongs to the same game world, not a collage of unrelated AI styles.

### Composition
- Portrait orientation, target **2:3**.
- Keep the main action inside the central 70% of the canvas.
- Reserve calm/low-detail space near the top and bottom for the card frame overlay.
- Use a clear foreground, midground, and background; avoid tiny distant subjects.
- One main focal point, one supporting effect, readable at thumbnail size.
- **No humans or humanoids anywhere in the image, including tiny background figures, reflections, statues, silhouettes, shadows, or implied characters.**
- No embedded typography, card title, UI, frame, watermark, signature, or logo.

### Element palettes
| Element | Palette / atmosphere |
|---|---|
| Fire | cam đỏ, vàng lửa, than đen |
| Water | xanh lam, cyan, trắng băng |
| Nature | lục ngọc, xanh rêu, vàng phấn |
| Lightning | tím điện, xanh lam, trắng hồ quang |
| Earth | nâu đá, đồng, vàng khoáng |
| Light | vàng trắng, kem, xanh trời nhạt |
| Dark | tím mực, đen than, đỏ thẫm |

### Rarity escalation
common = đơn giản, dễ đọc; rare = hiệu ứng/bố cục phức tạp hơn; epic = quy mô lớn, nhiều lớp; legendary = biểu tượng độc đáo, cảm giác huyền thoại; mythic = cảnh tượng đỉnh cao, điểm nhấn thị giác mạnh nhất.
Rarity changes visual scale and ornamentation, not the underlying art style. A Common card must still be beautiful and legible; Mythic should feel exceptional without becoming unreadable.

## 4. Card-type visual grammar

- **Attack:** show the strike, projectile, impact, weapon motion, or target interaction. Use directional movement and a clear impact point.
- **Skill:** show the technique or effect itself: autonomous defensive barriers, evasive water currents, elemental shells, healing flora, or abstract tactical constructs. Never depict a user, wielder, body, or humanoid stance.
- **Spell:** show the spell phenomenon itself: rune, beam, elemental wave, curse, seal, explosion, or transformation.
- **Power:** show a persistent source/system: relic, aura, engine, altar, elemental core, ritual, or ongoing field. Avoid depicting it as a one-off attack.

## 5. Master prompt template

Use this as the shared base, then append the individual card direction from section 7:

> Premium anime fantasy collectible card game illustration, portrait 2:3 composition. Depict **[CARD-SPECIFIC NON-HUMAN SUBJECT AND ACTION]** as the unmistakable focal point. The image must contain no humans or humanoids of any kind. The scene must visually communicate: **[GAMEPLAY EFFECT IN PLAIN LANGUAGE]**. Element identity: **[ELEMENT]**, using **[ELEMENT PALETTE]**. Card type: **[TYPE]** — follow its visual grammar. Rarity mood: **[RARITY]**. Cinematic anime lighting, refined painterly rendering, confident silhouette, elegant material detail, controlled particles, layered depth, dramatic but readable composition, cohesive high-end fantasy game art direction. Keep important content within the central 70%; leave low-detail breathing room near top and bottom for UI overlay. No text, letters, numbers, logos, watermark, signature, card frame, border, interface, collage, split panels.

### Mandatory exclusion rule and negative prompt

**Hard ban:** no humans, people, human or humanoid characters, faces, bodies, hands, fingers, skin, warriors, mages, angels, demons with human anatomy, humanoid monsters, human-shaped armor, mannequins, statues, silhouettes, shadows shaped like people, reflections of people, or human-like figures in the background. Do not imply a wielder or target through visible anatomy. Even tiny or distant human-like forms are forbidden.

> human, humans, person, people, man, woman, child, face, head, torso, arms, legs, hands, fingers, skin, human anatomy, humanoid, warrior, mage, angel, demon humanoid, character, character portrait, human silhouette, human shadow, human reflection, statue, mannequin, human-shaped armor, bipedal creature, malformed anatomy, photorealism, 3D plastic render, chibi, muddy composition, excessive bloom, random floating particles, over-detailed noisy background, illegible focal point, text, typography, watermark, logo, signature, border, card frame, UI, multiple unrelated scenes.

Allowed subjects are strictly non-human: elemental phenomena, autonomous weapons, artifacts, relics, terrain, architecture, flora, abstract runic systems, non-humanoid beasts, and non-humanoid elemental constructs.

## 6. File and naming specification

- Canonical source: `src/data/cardCatalogue.ts`.
- Destination: `public/art/cards/`.
- Filename: exact card ID + `.webp` (preferred) or `.jpg` if the tool cannot export WebP.
- One illustration per card; no sprite sheets or contact sheets as production assets.
- Keep a separate source/credit manifest recording generator, generation date, prompt version, and usage terms.
- Never overwrite an approved image silently. Use a review copy and get approval before replacement.

## 7. All-card visual brief

The gameplay text below is a reference for what the image must communicate; the visual concept is the art target. Do not put gameplay text into the image.

| Card ID | Card | Element / type / rarity | Illustration direction |
|---|---|---|---|
| `fire-ember-slash` | **Ember Slash** | fire / attack / common | Một lưỡi kiếm lửa tự chuyển động chém ngang, kéo vệt lửa cam và tia than; tuyệt đối không có người cầm kiếm. |
| `fire-cinder-guard` | **Cinder Guard** | fire / skill / common | Một tấm khiên than hồng tự hình thành giữa khung cảnh, tro bay thành vòng chắn; không có nhân vật. |
| `fire-flame-juggler` | **Ashen Duelist** | fire / attack / rare | Hai lưỡi kiếm lửa tự va cắt liên tiếp tạo thành chữ X, tàn lửa văng theo hai hướng; không có đấu sĩ hay bóng người. |
| `fire-scorch-script` | **Scorching Sigil** | fire / spell / rare | Cận cảnh ấn chú đỏ cam bùng sáng, ký tự ma pháp và luồng nhiệt xoáy. |
| `fire-inferno-heart` | **Inferno Heart** | fire / power / epic | Trái tim lò rèn rực đỏ phát xung lửa, vòng rune thể hiện sức mạnh duy trì. |
| `fire-eternal-phoenix` | **The Eternal Phoenix** | fire / spell / mythic | Phượng hoàng lửa tái sinh từ tro, cánh mở rộng và ánh sáng vàng trắng. |
| `water-river-parry` | **River Parry** | water / skill / common | Một lưỡi kiếm tự vận hành được dòng nước cong đỡ một luồng năng lượng đang lao tới; không có người cầm kiếm. |
| `water-riptide-cut` | **Riptide Cut** | water / attack / common | Một nhát chém thủy triều xé mặt nước thành lưỡi sóng sắc. |
| `water-frostbind` | **Frostbind** | water / spell / rare | Một khối tinh thể băng xanh khép lại quanh một lõi năng lượng trừu tượng, hơi lạnh lan ra; không có sinh vật hay cơ thể làm mục tiêu. |
| `water-tidal-ward` | **Tidal Ward** | water / skill / rare | Lá chắn thủy triều bán nguyệt tự cuộn thành nhiều lớp giáp nước rỗng ở trung tâm; không có chiến binh. |
| `water-glacier-mirror` | **Glacier Mirror** | water / power / epic | Tấm gương băng khổng lồ phản chiếu đòn đánh, tinh thể mọc thành khiên. |
| `water-leviathan-oath` | **Oath of the Deep** | water / power / legendary | Giao ước cổ dưới đáy biển, biểu tượng Leviathan phát sáng trong vực xanh thẳm. |
| `nature-thorn-whip` | **Thorn Whip** | nature / attack / common | Dây roi gai quất thành vòng cung, gai nhọn và độc tố xanh lục bắn ra. |
| `nature-sapling-ritual` | **Sapling Ritual** | nature / skill / common | Mầm cây phát sáng mọc xuyên đá, rễ đan thành một vòm bảo hộ quanh một viên đá phát sáng; không có người. |
| `nature-spore-cloud` | **Spore Cloud** | nature / spell / rare | Đám mây bào tử phát quang lan rộng trong khu rừng tối, hạt bụi độc rõ ràng. |
| `nature-elder-bloom` | **Elder Bloom** | nature / skill / rare | Đóa hoa cổ đại nở rộ, ánh sáng chữa lành và cánh hoa cuốn quanh vết thương. |
| `nature-wildheart-cycle` | **Wildheart Cycle** | nature / power / epic | Trái tim rừng già với vòng tuần hoàn lá, rễ và ánh sáng hồi phục. |
| `nature-worldroot-titan` | **Worldroot Guardian** | nature / attack / legendary | Cổ thụ khổng lồ trỗi dậy, những rễ cây khổng lồ quật xuống mặt đất và độc tố xanh lan; hình dáng hoàn toàn là thực vật, không tạo hình người. |
| `lightning-arc-bolt` | **Arc Bolt** | lightning / attack / common | Tia sét xanh tím phóng ra từ một tinh thể điện lơ lửng, đường điện rõ ràng và sắc gọn; không có bàn tay. |
| `lightning-static-step` | **Static Step** | lightning / skill / common | Một vòng điện tích lướt ngoặt qua nền đá, để lại quỹ đạo né tránh và lớp chắn mỏng; không có dấu chân hay cơ thể. |
| `lightning-chain-reaction` | **Chain Reaction** | lightning / spell / rare | Chuỗi tia sét nối nhiều điểm phát nổ trong không gian, bố cục dẫn mắt theo đường điện. |
| `lightning-thunderhead` | **Thunderhead** | lightning / power / epic | Đám mây giông tích tụ năng lượng phía trên chiến trường, tia chớp lóe từ lõi. |
| `lightning-storm-conduit` | **Storm Conduit** | lightning / power / legendary | Trụ dẫn sét hoặc lõi máy cổ hút và truyền dòng điện theo vòng mạch. |
| `lightning-tempest-sovereign` | **Tempest Sovereign** | lightning / attack / mythic | Ba nhánh sét khổng lồ tự xé bầu trời theo chuỗi liên hoàn, mỗi nhánh tạo một điểm va chạm; không có chiến binh. |
| `earth-flint-bash` | **Flint Bash** | earth / attack / common | Một khối đá lửa hình thành như thiên thạch nhỏ đập vỡ phiến đá, mảnh vỡ và tia lửa bắn ra; không có nắm đấm. |
| `earth-stonewall` | **Stonewall** | earth / skill / common | Bức tường đá mọc lên tức thì, khối đá xếp lớp chắn trọn khung hình. |
| `earth-granite-bastion` | **Granite Bastion** | earth / skill / rare | Pháo đài granite nhiều lớp dựng thành khiên, cảm giác vững chãi và nặng. |
| `earth-seismic-pulse` | **Seismic Pulse** | earth / spell / rare | Vòng xung chấn từ mặt đất lan ra, đá nứt theo các vòng đồng tâm. |
| `earth-tectonic-slam` | **Tectonic Slam** | earth / attack / epic | Cú nện làm mặt đất tách đôi, các mảng lục địa bật lên. |
| `earth-mountain-king` | **The Mountain King** | earth / power / legendary | Ngai đá cổ trên đỉnh núi, vương miện khoáng thạch và hào quang phòng thủ. |
| `light-dawn-spark` | **Dawn Spark** | light / spell / common | Một tia sáng bình minh xuyên bóng tối, lõi phép nhỏ nhưng rực rỡ. |
| `light-radiant-cover` | **Radiant Cover** | light / skill / common | Màn sáng vàng tạo mái vòm bao quanh một cổ vật phát sáng; không có nhân vật bên trong. |
| `light-sunfire-aegis` | **Sunfire Aegis** | light / skill / rare | Khiên mặt trời vàng trắng với các tia sáng như cánh, tư thế phòng thủ. |
| `light-purifying-ray` | **Purifying Ray** | light / spell / epic | Tia sáng thanh tẩy xuyên qua màn sương đen, bụi tối tan thành hạt sáng. |
| `light-choir-of-wardens` | **Choir of Wardens** | light / power / epic | Các vòng hào quang/ấn chú hộ vệ đồng điệu, không cần vẽ dàn chân dung thiên thần. |
| `light-celestial-edict` | **Celestial Edict** | light / spell / legendary | Một pháp lệnh thiên giới khổng lồ khắc bằng ánh sáng, cột sáng giáng xuống. |
| `dark-umbral-cut` | **Umbral Cut** | dark / attack / common | Lưỡi chém bóng tối mảnh, cong như vệt mực xé toạc nền sáng. |
| `dark-blood-price` | **Blood Price** | dark / skill / common | Một ấn huyết lơ lửng phía trên bàn thờ đá, dòng năng lượng đỏ thẫm tự kết thành lớp khiên; không có bàn tay hay cơ thể. |
| `dark-shadow-pact` | **Shadow Pact** | dark / spell / rare | Khế ước ma thuật hiện thành hai con dấu rune đối ứng giữa các khối bóng tối trừu tượng, phát sáng tím đen; không có bàn tay hay hình người. |
| `dark-grave-whisper` | **Grave Whisper** | dark / spell / rare | Làn khói từ ngôi mộ cổ cuộn thành những dải rune thì thầm trong sương; không tạo linh ảnh hay bóng người. |
| `dark-void-eater` | **Void Eater** | dark / power / epic | Miệng hố hư không hút ánh sáng và mảnh năng lượng vào lõi đen. |
| `dark-void-reaper` | **Void Reaper** | dark / attack / mythic | Lưỡi hái hư không quét qua chiến trường, vệt cắt nuốt mất ánh sáng. |
| `fire-coal-runner` | **Coal Runner** | fire / attack / common | Vệt lửa thấp tự lao sát mặt đất như một luồng năng lượng, than hồng kéo thành đường; không có bước chân. |
| `fire-kindling-veil` | **Kindling Veil** | fire / skill / rare | Màn tro lửa mỏng tự xoắn thành một lớp kén bảo vệ rỗng ở trung tâm; không có nhân vật hay áo choàng hình người. |
| `fire-furnace-heart` | **Furnace Heart** | fire / power / epic | Lò luyện kim cổ với lõi tim dung nham đập sáng, bánh răng/rune vận hành. |
| `fire-solar-cataclysm` | **Solar Cataclysm** | fire / spell / legendary | Mặt trời mini bùng nổ trên bầu trời, sóng nhiệt quét ngang phong cảnh. |
| `water-mist-step` | **Mist Step** | water / skill / common | Một cột sương nước tan ra rồi tái tụ thành xoáy nước ở vị trí khác, nhấn mạnh dịch chuyển; tuyệt đối không có bóng người. |
| `water-undertow` | **Undertow** | water / attack / rare | Dòng nước ngầm kéo một khối đá năng lượng xuống vực, xoáy nước tối cuộn ngược; không có chân hay đối thủ hình người. |
| `water-stillwater-sanctum` | **Stillwater Sanctum** | water / power / epic | Thánh điện chìm dưới hồ phẳng lặng, mặt nước tạo vòng bảo hộ tĩnh. |
| `water-leviathan-deluge` | **Leviathan Deluge** | water / spell / mythic | Leviathan khổng lồ trồi lên cùng cột sóng đại hồng thủy. |
| `nature-pollen-burst` | **Pollen Burst** | nature / spell / common | Bông hoa bung nở, phấn hoa phát sáng bắn thành chùm phép. |
| `nature-barkskin-remedy` | **Barkskin Remedy** | nature / skill / rare | Các lớp vỏ cây sống tự ghép thành một phiến giáp thực vật rỗng, vết nứt lành lại bằng nhựa cây; không có tay hay cơ thể. |
| `nature-venom-bloom` | **Venom Bloom** | nature / power / epic | Hoa độc nở với nhụy tím lục, gai và giọt độc lơ lửng. |
| `nature-ancient-bloom` | **Ancient Bloom** | nature / attack / legendary | Cây hoa cổ đại tung đòn bằng cánh hoa/rễ khổng lồ, sức sống bùng phát. |
| `lightning-sparkshot` | **Sparkshot** | lightning / spell / common | Viên đạn điện nhỏ phóng khỏi nòng/đầu ngón tay, đường bay rõ và gọn. |
| `lightning-overcharge` | **Overcharge** | lightning / skill / rare | Một lõi tinh thể hấp thụ điện quá tải, các mạch sáng chạy trên những vòng kim loại tự vận hành. |
| `lightning-livewire` | **Livewire Engine** | lightning / power / epic | Động cơ điện lộ lõi năng lượng, dây dẫn phát sáng và tia điện tuần hoàn. |
| `lightning-stormbreaker` | **Stormbreaker** | lightning / attack / legendary | Một chiếc búa sét cổ tự giáng xuống phiến đá, tia chớp xé bầu trời; không có người cầm hay xuất hiện trong cảnh. |
| `earth-gravel-crush` | **Gravel Crush** | earth / attack / common | Một khối đá sỏi khổng lồ rơi nghiền nát mặt đất, bụi đá bắn về phía trước; không có cú đấm hay bộ phận cơ thể. |
| `earth-ironroot-stance` | **Ironroot Stance** | earth / skill / rare | Các rễ kim loại đan khóa thành một pháo đài phòng thủ bám sâu vào nền đất; không tạo dáng đứng hay hình thể người. |
| `earth-deep-mountain` | **Deep Mountain** | earth / power / epic | Lõi núi phát sáng bên trong khối đá, năng lượng phòng thủ tích tụ theo tầng. |
| `earth-worldbreaker` | **Worldbreaker** | earth / spell / legendary | Sóng địa chấn ma thuật xé nứt đường chân trời, quy mô tận thế nhưng chủ thể rõ. |
| `light-guiding-flare` | **Guiding Flare** | light / attack / common | Ngọn pháo sáng vàng dẫn đường bay xuyên màn đêm, vệt sáng có hướng. |
| `light-verdict` | **Verdict of Dawn** | light / spell / rare | Thanh kiếm/cột sáng phán quyết từ trời, biểu tượng công lý thiên quang. |
| `light-halo-of-mercy` | **Halo of Mercy** | light / power / epic | Vòng hào quang chữa lành lơ lửng trên chiến trường, ánh sáng dịu nhưng mạnh. |
| `light-seraphic-aegis` | **Seraphic Aegis** | light / skill / legendary | Các phiến sáng hình cánh khép thành một chiếc khiên độc lập quanh một tinh thể nhỏ; không có thiên thần, người hay cơ thể được bảo vệ. |
| `dark-grave-offering` | **Grave Offering** | dark / skill / common | Lễ vật đặt trên bàn thờ mộ, năng lượng đỏ đen chuyển thành lớp chắn. |
| `dark-wither` | **Wither** | dark / spell / rare | Một luồng bóng tối chạm vào đóa hoa khiến cánh hoa héo rũ, hiệu ứng rút cạn sinh khí; không có bàn tay hay cơ thể. |
| `dark-abyssal-throne` | **Abyssal Throne** | dark / power / epic | Ngai đá dưới vực sâu với vương miện bóng tối, năng lượng hắc ám vận hành. |
| `dark-nightfall` | **Nightfall** | dark / spell / mythic | Bầu trời bị màn đêm nuốt chửng, một vầng trăng đen và sóng phép tối lan rộng. |

## 8. Acceptance checklist

Each image must pass all checks:
- [ ] Correct card ID and correct visual subject.
- [ ] Communicates the effect without relying on written text.
- [ ] Correct element palette and recognizable elemental identity.
- [ ] Card-type grammar is respected (Attack / Skill / Spell / Power).
- [ ] Rarity feels appropriate without changing the shared art style.
- [ ] Portrait 2:3, focal subject readable at small card size.
- [ ] Absolutely no humans or humanoids, including background figures, silhouettes, statues, hands, or human-shaped constructs.
- [ ] No text, watermark, logo, border, card frame, UI, or signature.
- [ ] No obvious anatomy/rendering defects.
- [ ] Not a near-duplicate of another card's composition.
- [ ] Approved commercial-use rights / provider terms checked and recorded.

**Batch gate:** Do not generate all 70 at once. First approve a 4–6 image calibration batch covering at least one Attack, one Skill, one Spell, one Power, and multiple elements. Then proceed in 7–10 image batches.

## 9. Initial calibration batch

Recommended first 6 cards to validate style and visual grammar:
1. `fire-ember-slash` — Attack / fire / Common.
2. `water-river-parry` — Skill / water / Common.
3. `nature-spore-cloud` — Spell / nature / Rare.
4. `lightning-storm-conduit` — Power / lightning / Legendary.
5. `earth-tectonic-slam` — Attack / earth / Epic.
6. `dark-void-reaper` — Attack / dark / Mythic.

These are calibration examples, not a reduced scope. Final scope remains all 70 cards.

## 10. Risks and safeguards

- **Style drift:** generate in small batches using the same style reference and master prompt.
- **Human/humanoid contamination:** reject and regenerate any image containing even one human-like feature or figure. The entire 70-card set must remain strictly non-human; this is a hard requirement, not a stylistic preference.
- **Repeated compositions:** vary camera angle, focal subject, distance, and scene type; track visual motifs across batches.
- **Over-glow / AI noise:** prefer crisp silhouettes and controlled lighting over bloom-heavy effects.
- **Rights uncertainty:** no asset enters a public release until the provider's commercial-use terms are checked.
- **Missing files:** do not add a path to `CardArtwork.tsx` until the corresponding asset is present and reviewed.

## 11. Definition of done

- 70/70 canonical IDs have approved illustrations.
- 70/70 files use consistent naming and portrait dimensions.
- No broken image paths or accidental duplicate artwork.
- All images pass the acceptance checklist.
- Asset provenance and usage terms are recorded.
- `CardArtwork.tsx` maps every approved asset; no completed card shows the pending placeholder.
