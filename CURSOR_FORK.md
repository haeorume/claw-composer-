# Claw Composer (Cursor 스타일 Roo Code 포크)

Roo Code를 포크해 **Cursor Composer**와 비슷한 UI·모드·레이아웃으로 쓰기 위한 로컬 확장입니다.

## 변경 사항 (upstream 대비)

- 내장 모드명: `📋 Plan` · `⌨ Code` · `💬 Ask` · `🐛 Debug` · `🔀 Multitask`
- 사이드바 타이틀: **Composer**
- 웰컴/플레이스홀더: Cursor 스타일 (`Plan, Build, / for skills, @ for context`)
- `루가 말했다` / `You said` 헤더 제거
- `.roomodes`: **∞ Agent** 커스텀 모드

## 빌드 & 설치 (Windows)

```bat
tools\build_claw_composer.bat
```

또는 수동:

```bat
cd claw-composer
pnpm install --frozen-lockfile
pnpm vsix
code --install-extension src\roo-cline-3.x.x.vsix --force
```

## VS Code 레이아웃 (Cursor 유사)

- Activity Bar: **좌측 세로** (`workbench.activityBar.location: default`)
- 터미널: 하단 에디터 영역만 (우측 패널 아래 X)
- `tools\vscode_roocode_only.bat` — 레이아웃 + 설정 일괄 적용

## GitHub에 올리기

```bat
cd claw-composer
git remote rename origin upstream
git remote add origin https://github.com/YOUR_USER/claw-composer.git
git checkout -b cursor-fork
git add -A
git commit -m "Cursor-style fork: modes, Composer UI, Claw agent"
git push -u origin cursor-fork
```

마켓플레이스 **Roo Code 자동 업데이트**는 이 포크와 충돌합니다.  
설치 후 마켓플레이스 버전을 **비활성화**하거나 `extensions.autoUpdate: false`를 권장합니다.

## 임시 패치 (빌드 전)

마켓플레이스 확장만 쓸 때 (업데이트 시 초기화됨):

```bat
set PYTHONIOENCODING=utf-8
python tools\patch_roo_cursor_ui.py
```

## upstream 동기화

```bat
git fetch upstream
git merge upstream/main
# 충돌 시 packages/types/src/mode.ts, webview-ui i18n 확인
```
