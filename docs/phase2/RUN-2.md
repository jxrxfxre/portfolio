# phase2 실행 순서

> 실제로는 P0 세션에서 N·M 까지 한 번에 처리했다. 아래 절차는 참고용. 남은 점검: `docs/handoff/P0.md`

## 0. 파일 넣기
압축을 저장소 루트(`~/dev/portfolio`)에 풀어 `docs/phase2/`, `scripts/setup-phase2.sh` 를 추가합니다.
```bash
cd ~/dev/portfolio && git add docs/phase2 scripts/setup-phase2.sh && git commit -m "phase2 plan"
```

## 1. P0 (단독)
```bash
cd ~/dev/portfolio && claude
```
> CLAUDE.md, docs/PLAN.md, docs/phase2/PLAN-2.md 를 읽고 docs/phase2/tasks/P0-contract.md 를 수행해. 1단계 보고 후 내 확인을 기다려.

보고를 확인하고 "진행"이라고 답하면 2단계를 적용하고, 작업 폴더(`../pf2-ui`)까지 만듭니다.

## 2. 작업 세션 (1개)
```bash
cd ~/dev/pf2-ui && claude
```
> CLAUDE.md, docs/PLAN.md, docs/phase2/PLAN-2.md, docs/phase2/tasks/N-ui.md 를 읽고 수행해. 끝나면 자기 브랜치에 커밋해.

## 3. 병합
```bash
cd ~/dev/portfolio && claude
```
> docs/phase2/tasks/M-merge.md 를 수행해.
