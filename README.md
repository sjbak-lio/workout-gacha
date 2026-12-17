# 오늘의 운동 뽑기 (Pixel Workout Gacha)

도트(픽셀) 캡슐 뽑기 기계로 오늘 할 운동을 정하는 웹 게임.

- 12종목: 러닝, 격투기, 테니스, 수영, 자전거, 요가, 줄넘기, 등산, 축구, 농구, 헬스, 배드민턴
- 등급: N 50% · R 30% · SR 15% · SSR 5% (등급이 높을수록 미션이 빡세짐)
- 내 도감: 브라우저(localStorage)에 저장
- 오늘의 랭킹: Supabase `workout_draws` 테이블에 뽑기 기록 저장·집계

순수 HTML/CSS/JS, 빌드 없음. 로컬 실행: `python3 -m http.server` 후 접속.
