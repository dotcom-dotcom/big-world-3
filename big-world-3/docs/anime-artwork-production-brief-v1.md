# LEGENDS OF THE ETERNAL DECK — Anime Artwork Production Brief v1

**Status:** Approved direction / production brief draft  
**Owner:** Product Owner  
**Art direction:** Anime fantasy, high-detail game illustration  
**Budget:** Zero-cost workflow only  
**Scope:** Full 70-card catalogue  
**Target:** 70 distinct illustrations, consistent visual language, ready for card-frame integration

## 1. Production goal

Create a cohesive anime-fantasy card-art set for all 70 cards in `src/data/cardCatalogue.ts`. The illustration must communicate the card's actual gameplay action at a glance. Artwork is not a portrait collection: environmental scenes, weapons, magical phenomena, defensive constructs, artifacts, creatures, and silhouettes are all valid subjects.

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
- **Skill:** show a deliberate technique, stance, dodge, guard, healing action, or tactical maneuver. A character may appear, but the action/effect is the subject.
- **Spell:** show the spell phenomenon itself: rune, beam, elemental wave, curse, seal, explosion, or transformation.
- **Power:** show a persistent source/system: relic, aura, engine, altar, elemental core, ritual, or ongoing field. Avoid depicting it as a one-off attack.

## 5. Master prompt template

Use this as the shared base, then append the individual card direction from section 7:

> Premium anime fantasy collectible card game illustration, portrait 2:3 composition. Depict **[CARD-SPECIFIC SUBJECT AND ACTION]** as the unmistakable focal point. The scene must visually communicate: **[GAMEPLAY EFFECT IN PLAIN LANGUAGE]**. Element identity: **[ELEMENT]**, using **[ELEMENT PALETTE]**. Card type: **[TYPE]** — follow its visual grammar. Rarity mood: **[RARITY]**. Cinematic anime lighting, refined painterly rendering, confident silhouette, elegant material detail, controlled particles, layered depth, dramatic but readable composition, cohesive high-end fantasy game art direction. Keep important content within the central 70%; leave low-detail breathing room near top and bottom for UI overlay. No text, letters, numbers, logos, watermark, signature, card frame, border, interface, collage, split panels.

### Negative prompt / exclusions

> photorealism, 3D plastic render, chibi, generic character lineup, character portrait without action, muddy composition, excessive bloom, random floating particles, over-detailed noisy background, illegible silhouette, duplicated limbs, malformed hands, extra fingers, inconsistent anatomy, text, typography, watermark, logo, signature, border, card frame, UI, multiple unrelated scenes.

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
| `fire-ember-slash` | **Ember Slash** | fire / attack / common | Một kiếm sĩ lao chém ngang, lưỡi kiếm kéo vệt lửa cam và tia than; không cần thấy rõ mặt. |
| `fire-cinder-guard` | **Cinder Guard** | fire / skill / common | Một tấm khiên than hồng dựng lên giữa nhân vật và đòn đánh, tro bay thành vòng chắn. |
| `fire-flame-juggler` | **Ashen Duelist** | fire / attack / rare | Hai đường kiếm lửa liên tiếp tạo thành chữ X, bóng đấu sĩ chỉ là silhouette hậu cảnh. |
| `fire-scorch-script` | **Scorching Sigil** | fire / spell / rare | Cận cảnh ấn chú đỏ cam bùng sáng, ký tự ma pháp và luồng nhiệt xoáy. |
| `fire-inferno-heart` | **Inferno Heart** | fire / power / epic | Trái tim lò rèn rực đỏ phát xung lửa, vòng rune thể hiện sức mạnh duy trì. |
| `fire-eternal-phoenix` | **The Eternal Phoenix** | fire / spell / mythic | Phượng hoàng lửa tái sinh từ tro, cánh mở rộng và ánh sáng vàng trắng. |
| `water-river-parry` | **River Parry** | water / skill / common | Lưỡi kiếm đỡ đòn bằng dòng nước cong, giọt nước và tia va chạm rõ nét. |
| `water-riptide-cut` | **Riptide Cut** | water / attack / common | Một nhát chém thủy triều xé mặt nước thành lưỡi sóng sắc. |
| `water-frostbind` | **Frostbind** | water / spell / rare | Ấn băng đóng băng mục tiêu trong tinh thể băng xanh, hơi lạnh lan ra. |
| `water-tidal-ward` | **Tidal Ward** | water / skill / rare | Lá chắn thủy triều bán nguyệt ôm lấy chiến binh, dòng nước cuộn thành giáp. |
| `water-glacier-mirror` | **Glacier Mirror** | water / power / epic | Tấm gương băng khổng lồ phản chiếu đòn đánh, tinh thể mọc thành khiên. |
| `water-leviathan-oath` | **Oath of the Deep** | water / power / legendary | Giao ước cổ dưới đáy biển, biểu tượng Leviathan phát sáng trong vực xanh thẳm. |
| `nature-thorn-whip` | **Thorn Whip** | nature / attack / common | Dây roi gai quất thành vòng cung, gai nhọn và độc tố xanh lục bắn ra. |
| `nature-sapling-ritual` | **Sapling Ritual** | nature / skill / common | Mầm cây phát sáng mọc xuyên đá, rễ quấn thành lớp bảo hộ quanh người. |
| `nature-spore-cloud` | **Spore Cloud** | nature / spell / rare | Đám mây bào tử phát quang lan rộng trong khu rừng tối, hạt bụi độc rõ ràng. |
| `nature-elder-bloom` | **Elder Bloom** | nature / skill / rare | Đóa hoa cổ đại nở rộ, ánh sáng chữa lành và cánh hoa cuốn quanh vết thương. |
| `nature-wildheart-cycle` | **Wildheart Cycle** | nature / power / epic | Trái tim rừng già với vòng tuần hoàn lá, rễ và ánh sáng hồi phục. |
| `nature-worldroot-titan` | **Worldroot Guardian** | nature / attack / legendary | Cổ thụ khổng lồ trỗi dậy, rễ như cánh tay giáng xuống và độc tố xanh lan. |
| `lightning-arc-bolt` | **Arc Bolt** | lightning / attack / common | Tia sét xanh tím bật khỏi đầu ngón tay, đường điện rõ ràng và sắc gọn. |
| `lightning-static-step` | **Static Step** | lightning / skill / common | Bước chân né đòn trên nền điện tích, vòng điện tạo lớp chắn mỏng. |
| `lightning-chain-reaction` | **Chain Reaction** | lightning / spell / rare | Chuỗi tia sét nối nhiều điểm phát nổ trong không gian, bố cục dẫn mắt theo đường điện. |
| `lightning-thunderhead` | **Thunderhead** | lightning / power / epic | Đám mây giông tích tụ năng lượng phía trên chiến trường, tia chớp lóe từ lõi. |
| `lightning-storm-conduit` | **Storm Conduit** | lightning / power / legendary | Trụ dẫn sét hoặc lõi máy cổ hút và truyền dòng điện theo vòng mạch. |
| `lightning-tempest-sovereign` | **Tempest Sovereign** | lightning / attack / mythic | Chiến binh giữa bão sét tung chuỗi ba nhát đánh, sét chia thành ba nhánh. |
| `earth-flint-bash` | **Flint Bash** | earth / attack / common | Nắm đấm bọc đá lửa đập vỡ phiến đá, mảnh vỡ và tia lửa bắn ra. |
| `earth-stonewall` | **Stonewall** | earth / skill / common | Bức tường đá mọc lên tức thì, khối đá xếp lớp chắn trọn khung hình. |
| `earth-granite-bastion` | **Granite Bastion** | earth / skill / rare | Pháo đài granite nhiều lớp dựng thành khiên, cảm giác vững chãi và nặng. |
| `earth-seismic-pulse` | **Seismic Pulse** | earth / spell / rare | Vòng xung chấn từ mặt đất lan ra, đá nứt theo các vòng đồng tâm. |
| `earth-tectonic-slam` | **Tectonic Slam** | earth / attack / epic | Cú nện làm mặt đất tách đôi, các mảng lục địa bật lên. |
| `earth-mountain-king` | **The Mountain King** | earth / power / legendary | Ngai đá cổ trên đỉnh núi, vương miện khoáng thạch và hào quang phòng thủ. |
| `light-dawn-spark` | **Dawn Spark** | light / spell / common | Một tia sáng bình minh xuyên bóng tối, lõi phép nhỏ nhưng rực rỡ. |
| `light-radiant-cover` | **Radiant Cover** | light / skill / common | Màn sáng vàng tạo mái vòm che chở một nhân vật nhỏ bên trong. |
| `light-sunfire-aegis` | **Sunfire Aegis** | light / skill / rare | Khiên mặt trời vàng trắng với các tia sáng như cánh, tư thế phòng thủ. |
| `light-purifying-ray` | **Purifying Ray** | light / spell / epic | Tia sáng thanh tẩy xuyên qua màn sương đen, bụi tối tan thành hạt sáng. |
| `light-choir-of-wardens` | **Choir of Wardens** | light / power / epic | Các vòng hào quang/ấn chú hộ vệ đồng điệu, không cần vẽ dàn chân dung thiên thần. |
| `light-celestial-edict` | **Celestial Edict** | light / spell / legendary | Một pháp lệnh thiên giới khổng lồ khắc bằng ánh sáng, cột sáng giáng xuống. |
| `dark-umbral-cut` | **Umbral Cut** | dark / attack / common | Lưỡi chém bóng tối mảnh, cong như vệt mực xé toạc nền sáng. |
| `dark-blood-price` | **Blood Price** | dark / skill / common | Bàn tay đặt lên ấn huyết, máu biến thành lớp giáp đỏ thẫm quanh cơ thể. |
| `dark-shadow-pact` | **Shadow Pact** | dark / spell / rare | Khế ước ma thuật giữa bàn tay và bóng đen, con dấu tím đen phát sáng. |
| `dark-grave-whisper` | **Grave Whisper** | dark / spell / rare | Làn khói từ ngôi mộ cổ tạo thành lời thì thầm, linh ảnh mờ trong sương. |
| `dark-void-eater` | **Void Eater** | dark / power / epic | Miệng hố hư không hút ánh sáng và mảnh năng lượng vào lõi đen. |
| `dark-void-reaper` | **Void Reaper** | dark / attack / mythic | Lưỡi hái hư không quét qua chiến trường, vệt cắt nuốt mất ánh sáng. |
| `fire-coal-runner` | **Coal Runner** | fire / attack / common | Vệt lửa thấp sát mặt đất theo bước chân chạy, than hồng kéo thành đường. |
| `fire-kindling-veil` | **Kindling Veil** | fire / skill / rare | Màn tro lửa mỏng quấn quanh nhân vật như áo choàng bảo vệ. |
| `fire-furnace-heart` | **Furnace Heart** | fire / power / epic | Lò luyện kim cổ với lõi tim dung nham đập sáng, bánh răng/rune vận hành. |
| `fire-solar-cataclysm` | **Solar Cataclysm** | fire / spell / legendary | Mặt trời mini bùng nổ trên bầu trời, sóng nhiệt quét ngang phong cảnh. |
| `water-mist-step` | **Mist Step** | water / skill / common | Bóng người tan thành sương nước rồi xuất hiện ở vị trí khác, nhấn mạnh né tránh. |
| `water-undertow` | **Undertow** | water / attack / rare | Dòng nước ngầm kéo chân đối thủ xuống, xoáy nước tối cuộn ngược. |
| `water-stillwater-sanctum` | **Stillwater Sanctum** | water / power / epic | Thánh điện chìm dưới hồ phẳng lặng, mặt nước tạo vòng bảo hộ tĩnh. |
| `water-leviathan-deluge` | **Leviathan Deluge** | water / spell / mythic | Leviathan khổng lồ trồi lên cùng cột sóng đại hồng thủy. |
| `nature-pollen-burst` | **Pollen Burst** | nature / spell / common | Bông hoa bung nở, phấn hoa phát sáng bắn thành chùm phép. |
| `nature-barkskin-remedy` | **Barkskin Remedy** | nature / skill / rare | Lớp vỏ cây sống phủ lên cánh tay/giáp, vết nứt lành lại bằng nhựa cây. |
| `nature-venom-bloom` | **Venom Bloom** | nature / power / epic | Hoa độc nở với nhụy tím lục, gai và giọt độc lơ lửng. |
| `nature-ancient-bloom` | **Ancient Bloom** | nature / attack / legendary | Cây hoa cổ đại tung đòn bằng cánh hoa/rễ khổng lồ, sức sống bùng phát. |
| `lightning-sparkshot` | **Sparkshot** | lightning / spell / common | Viên đạn điện nhỏ phóng khỏi nòng/đầu ngón tay, đường bay rõ và gọn. |
| `lightning-overcharge` | **Overcharge** | lightning / skill / rare | Nhân vật hấp thụ điện quá tải, các mạch sáng chạy trên giáp và vũ khí. |
| `lightning-livewire` | **Livewire Engine** | lightning / power / epic | Động cơ điện lộ lõi năng lượng, dây dẫn phát sáng và tia điện tuần hoàn. |
| `lightning-stormbreaker` | **Stormbreaker** | lightning / attack / legendary | Chiến binh giáng búa hoặc vũ khí sét xuống, tia chớp xé bầu trời. |
| `earth-gravel-crush` | **Gravel Crush** | earth / attack / common | Khối đá sỏi nghiền nát mặt đất dưới cú đấm, bụi đá bắn về phía trước. |
| `earth-ironroot-stance` | **Ironroot Stance** | earth / skill / rare | Thế thủ vững như rễ sắt, rễ kim loại khóa chân và dựng lớp chắn. |
| `earth-deep-mountain` | **Deep Mountain** | earth / power / epic | Lõi núi phát sáng bên trong khối đá, năng lượng phòng thủ tích tụ theo tầng. |
| `earth-worldbreaker` | **Worldbreaker** | earth / spell / legendary | Sóng địa chấn ma thuật xé nứt đường chân trời, quy mô tận thế nhưng chủ thể rõ. |
| `light-guiding-flare` | **Guiding Flare** | light / attack / common | Ngọn pháo sáng vàng dẫn đường bay xuyên màn đêm, vệt sáng có hướng. |
| `light-verdict` | **Verdict of Dawn** | light / spell / rare | Thanh kiếm/cột sáng phán quyết từ trời, biểu tượng công lý thiên quang. |
| `light-halo-of-mercy` | **Halo of Mercy** | light / power / epic | Vòng hào quang chữa lành lơ lửng trên chiến trường, ánh sáng dịu nhưng mạnh. |
| `light-seraphic-aegis` | **Seraphic Aegis** | light / skill / legendary | Đôi cánh ánh sáng khép thành khiên quanh nhân vật, cảm giác bảo hộ. |
| `dark-grave-offering` | **Grave Offering** | dark / skill / common | Lễ vật đặt trên bàn thờ mộ, năng lượng đỏ đen chuyển thành lớp chắn. |
| `dark-wither` | **Wither** | dark / spell / rare | Bàn tay bóng tối làm một đóa hoa héo rũ, hiệu ứng rút cạn sinh khí. |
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
- **Portrait bias:** enforce card-type grammar; at least half the concepts should not be conventional character portraits.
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
