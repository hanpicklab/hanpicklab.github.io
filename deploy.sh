#!/bin/sh
# 일상 스마트 계산기 배포 스크립트
# 사용법: sh work/site/deploy.sh
# 전제: GitHub 쓰기 권한이 있는 자격 증명으로 실행해야 합니다.
set -e

cd "$(dirname "$0")"

REPO="hanpicklab/hanpicklab.github.io"
URL="https://github.com/${REPO}.git"
SITE="https://hanpicklab.github.io/"

echo "[1/5] git 저장소 준비"
if [ ! -d .git ]; then
  git init -q
fi
git config user.name "hanpicklab"
git config user.email "hanpicklab@users.noreply.github.com"
git branch -M main
git add -A
if git diff --cached --quiet; then
  echo "  변경 사항 없음"
else
  git commit -q -m "일상 스마트 계산기: 사이트 갱신"
fi

echo "[2/5] 원격 저장소 연결 및 푸시"
git remote remove origin 2>/dev/null || true
git remote add origin "$URL"
git push -u origin main

echo "[3/5] GitHub Pages 활성화 (main 브랜치 루트)"
gh api --method POST "repos/${REPO}/pages" \
  -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 \
  || gh api --method PUT "repos/${REPO}/pages" \
       -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 \
  || echo "  Pages 설정은 GitHub 웹에서 확인이 필요할 수 있습니다."

echo "[4/5] Pages 설정 확인"
gh api "repos/${REPO}/pages" --jq '{status, html_url, source}' 2>/dev/null || true

echo "[5/5] 배포 대기"
i=0
while [ $i -lt 30 ]; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$SITE" || true)
  echo "  ${i}0초: HTTP ${code}"
  if [ "$code" = "200" ]; then
    echo "배포 완료: $SITE"
    exit 0
  fi
  i=$((i + 1))
  sleep 10
done

echo "아직 200이 아닙니다. GitHub Actions의 pages build 상태를 확인하세요."
exit 1
