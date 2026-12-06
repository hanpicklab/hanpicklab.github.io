# 일상 스마트 계산기 (한픽랩)

생활 속 숫자를 빠르게 정리하는 무료 계산기 모음입니다.

- 사이트: https://hanpicklab.github.io/
- 판매 마진 및 부가세 계산기: https://hanpicklab.github.io/margin.html
- 대출 이자 및 월 상환액 계산기: https://hanpicklab.github.io/loan.html
- 퇴직금 및 실업급여 계산기: https://hanpicklab.github.io/severance.html
- 2026 연봉 실수령액 계산기: https://hanpicklab.github.io/salary.html
- 2026 연말정산 환급액 계산기: https://hanpicklab.github.io/yearend.html

## 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 홈, 계산기 목록 |
| `margin.html` | 판매 마진 및 부가세 계산기 |
| `loan.html` | 대출 이자 및 월 상환액 계산기 |
| `severance.html` | 퇴직금 및 실업급여 계산기 |
| `salary.html` | 2026 연봉 실수령액 계산기 |
| `yearend.html` | 2026 연말정산 환급액 계산기 |
| `about.html` | 사이트 소개 |
| `privacy.html` | 개인정보처리방침 |
| `terms.html` | 이용약관 |
| `assets/style.css` | 공통 스타일 |
| `assets/common.js` | 공통 스크립트 (숫자 서식, 입력 처리) |
| `assets/margin.js`, `assets/loan.js`, `assets/severance.js`, `assets/salary.js`, `assets/yearend.js` | 계산기 로직 |
| `sitemap.xml`, `robots.txt` | 검색엔진 안내 |

## 원칙

- 서버 없이 정적 파일로만 동작합니다. 계산은 모두 브라우저에서 이루어지고 입력값은 전송되거나 저장되지 않습니다.
- 결과 화면에 중간 계산값을 모두 노출합니다.
- 세율과 상한액 같은 기준은 각 페이지 하단에 기준일과 근거를 적습니다.

## 배포

GitHub Pages (main 브랜치 루트). 파일을 수정해 push하면 1분 안에 반영됩니다.

## 문의

https://github.com/hanpicklab/hanpicklab.github.io/issues
