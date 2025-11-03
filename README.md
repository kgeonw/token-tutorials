# ERC20 & ERC721 교육 자료

이 저장소는 ERC20과 ERC721 토큰 표준을 단계별로 학습할 수 있는 교육용 자료입니다.

## 사전 준비

```bash
npm install
```

## 학습 방법

각 단계는 별도의 git commit으로 관리되어 있습니다. 다음 명령어로 단계별로 이동할 수 있습니다:

```bash
# 특정 단계로 이동
git checkout <step-name>

# 모든 단계 목록 보기
git log --oneline
```

## 학습 단계

### ERC20 토큰
1. **Step 1**: 기본 토큰 구조 (변수와 생성자)
2. **Step 2**: Transfer 기능 구현
3. **Step 3**: Allowance와 TransferFrom 구현
4. **Step 4**: 완전한 ERC20 (이벤트 포함)

### ERC721 NFT
5. **Step 5**: 기본 NFT 구조
6. **Step 6**: Minting과 소유권 관리
7. **Step 7**: Transfer 기능 구현
8. **Step 8**: Approval 메커니즘
9. **Step 9**: 완전한 ERC721 (메타데이터 포함)

## 테스트 실행

```bash
npx hardhat test
```

## 컴파일

```bash
npx hardhat compile
```
