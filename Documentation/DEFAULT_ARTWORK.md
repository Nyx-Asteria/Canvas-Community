# Bundled Kia and Hyundai artwork baseline

Owner-selected 30 factory targets from the folder inventory, plus seven existing mod icons and two separate Engineering and Dealer Menu entries. Both styled default packs target these same 39 entries; any pack can still contain just one valid icon. The 16 other factory candidates are retained for optional community artwork. These are artwork targets, not verified runtime mappings or a release gate.

Current design review: 11 keep, 12 rework, 16 new. Hyundai is the master artwork reference; HMG-API, Nemesis and Tiles establish the illuminated glass style. All exported replacements are 99 × 99 PNG. Only original or appropriately licensed artwork may be distributed.

## Keep (11)

| Artwork | Directory |
| --- | --- |
| Radio | `Factory/Radio/` |
| Phone Projection | `Factory/PhoneProjection/` |
| Settings | `Factory/Settings/` |
| User's Manual | `Factory/UsersManual/` |
| Climate | `Factory/Climate/` |
| Valet Mode | `Factory/ValetMode/` |
| HD Radio Data | `Factory/HDRadioData/` |
| HMG-API | `Mods/hmgapi.app/` |
| Tile Manager | `Mods/dev.lemoyne.tiles/` |
| NEMESIS | `Mods/com.nemesis.manager/` |
| Light Studio | `Mods/com.deflight.lightstudio/` |

## Rework (12)

| Artwork | Directory |
| --- | --- |
| Map | `Factory/Map/` |
| Navigation | `Factory/Navigation/` |
| Media | `Factory/Media/` |
| Phone | `Factory/Phone/` |
| Apple CarPlay | `Factory/CarPlay/` |
| Android Auto | `Factory/AndroidAuto/` |
| Voice Memo | `Factory/VoiceMemo/` |
| Kia Connect | `Factory/KiaConnect/` |
| Notifications | `Factory/Notifications/` |
| Comfort | `Mods/dev.lemoyne.comfort/` |
| Button Mapper | `Mods/com.deflight.buttonmapper/` |
| Brake Indicator | `Mods/dev.lemoyne.brakeindicator/` |

## New (16)

| Artwork | Directory |
| --- | --- |
| My Menu | `Factory/MyMenu/` |
| Quiet Mode | `Factory/QuietMode/` |
| Passenger View | `Factory/PassengerView/` |
| Sound Mood Lamp | `Factory/SoundMoodLamp/` |
| Air Purifier | `Factory/AirPurifier/` |
| Performance Mode | `Factory/PerformanceMode/` |
| Driving Information | `Factory/DrivingInformation/` |
| Information | `Factory/Information/` |
| EV | `Factory/EV/` |
| Baidu CarLife | `Factory/BaiduCarLife/` |
| DMB | `Factory/DMB/` |
| Naver VIBE | `Factory/NaverVibe/` |
| USB Video | `Factory/USBVideo/` |
| Sounds of Nature | `Factory/SoundsOfNature/` |
| Engineering Menu | `Mods/engineering-dealer-menus/engineering/` |
| Dealer Menu | `Mods/engineering-dealer-menus/dealer/` |

Engineering and Dealer identities are taken from [the 1.0 manifest](https://github.com/Nyx-Asteria/Engineering-and-Dealer-Menus/blob/d74e80ab76bcdbcf68dfc3d50a685176bade6f83/engineering-dealer-menus/mod.json). Both use the same OEM package but different launcher IDs and activities. Do not merge these into one package-based replacement. Runtime lookup remains to be verified in Canvas.
