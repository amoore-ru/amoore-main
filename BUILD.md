# Сборка amoore-chat (Tauri v2)

Требуются Node.js, Rust и зависимости Tauri для платформы. В каталоге `amoore-chat`: `npm install`.

- macOS (.dmg): `npm run build:mac`
- Windows (.msi, .exe): `npm run tauri build`
- Android (.apk): `npm run android:init`, затем `npm run android:build`

Оболочка открывает https://chat.amoore.cc.cd; при другом адресе замените его в `src-tauri`.
