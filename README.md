# ERC20 & ERC721 토큰 교육 자료

OpenZeppelin을 사용하여 ERC20과 ERC721 토큰 표준을 단계별로 학습할 수 있는 교육용 저장소입니다.

## 사전 준비

### 필수 요구사항
- Node.js 20+ (추천: 22 LTS)
- npm 또는 yarn

### 설치
```bash
npm install
```

## 학습 방법

각 단계는 별도의 git commit으로 관리되어 있습니다.

### 단계별 이동
```bash
# 모든 커밋 목록 보기 (단계 확인)
git log --oneline

# 특정 커밋으로 이동 (예: Step 1)
git checkout <commit-hash>

# 최신 상태로 돌아오기
git checkout master
```

### 전체 코드 보기
모든 단계의 코드는 `contracts/` 폴더에 있으며, 각 파일은 독립적으로 학습할 수 있습니다:
- `Step1_BasicERC20.sol` ~ `Step4_PausableERC20.sol`: ERC20 단계별 학습
- `Step5_BasicERC721.sol` ~ `Step8_CompleteERC721.sol`: ERC721 단계별 학습

## 학습 단계

### 📊 ERC20 토큰 (Fungible Token)

| 단계 | 파일 | 학습 내용 |
|------|------|-----------|
| **Step 1** | `Step1_BasicERC20.sol` | - OpenZeppelin ERC20 상속<br>- 초기 공급량 설정<br>- 기본 transfer, approve 기능 |
| **Step 2** | `Step2_MintableERC20.sol` | - Ownable 상속<br>- mint() 함수 추가<br>- 접근 제어 (onlyOwner) |
| **Step 3** | `Step3_BurnableERC20.sol` | - ERC20Burnable 확장<br>- burn(), burnFrom() 함수<br>- 토큰 소각 메커니즘 |
| **Step 4** | `Step4_PausableERC20.sol` | - ERC20Pausable 확장<br>- pause(), unpause() 함수<br>- 긴급 정지 기능<br>- **완전한 ERC20 구현** |

### 🎨 ERC721 NFT (Non-Fungible Token)

| 단계 | 파일 | 학습 내용 |
|------|------|-----------|
| **Step 5** | `Step5_BasicERC721.sol` | - OpenZeppelin ERC721 상속<br>- NFT mint 기능<br>- 소유권 조회 (ownerOf, balanceOf)<br>- NFT 전송 및 승인 |
| **Step 6** | `Step6_URIStorageERC721.sol` | - ERC721URIStorage 확장<br>- 메타데이터 URI 설정<br>- tokenURI 관리<br>- 동적 NFT 구현 |
| **Step 7** | `Step7_EnumerableERC721.sol` | - ERC721Enumerable 확장<br>- totalSupply(), tokenByIndex()<br>- 소유 NFT 목록 조회<br>- tokensOfOwner() 커스텀 함수 |
| **Step 8** | `Step8_CompleteERC721.sol` | - 모든 확장 결합<br>- Burnable, Pausable 추가<br>- 프로덕션 레벨 NFT<br>- **완전한 ERC721 구현** |

## 테스트 실행

### 전체 테스트
```bash
npm test
# 또는
npx hardhat test
```

### 특정 단계 테스트
```bash
npx hardhat test test/Step1_BasicERC20.test.js
npx hardhat test test/Step5_BasicERC721.test.js
```

## 컴파일

```bash
npx hardhat compile
```

## 주요 학습 포인트

### ERC20 vs ERC721

| 특성 | ERC20 | ERC721 |
|------|-------|--------|
| 대체 가능성 | 대체 가능 (Fungible) | 대체 불가능 (Non-Fungible) |
| 단위 | 소수점 가능 (decimals) | 정수 단위 (tokenId) |
| 용도 | 화폐, 포인트, 거버넌스 토큰 | 예술품, 게임 아이템, 부동산 |
| 전송 | transfer(to, amount) | transferFrom(from, to, tokenId) |
| 잔액 | balanceOf() - 토큰 개수 | balanceOf() - NFT 개수 |

### OpenZeppelin 확장 패턴

#### ERC20 확장
- `ERC20Burnable`: 토큰 소각 기능
- `ERC20Pausable`: 긴급 정지 기능
- `Ownable`: 소유권 관리

#### ERC721 확장
- `ERC721URIStorage`: 메타데이터 URI 저장
- `ERC721Enumerable`: NFT 목록 조회
- `ERC721Burnable`: NFT 소각
- `ERC721Pausable`: 긴급 정지

## 실전 활용 사례

### ERC20 활용
- 거래소 토큰
- DeFi 프로토콜 토큰
- 게임 내 화폐
- 리워드 포인트

### ERC721 활용
- 게임 아이템 (무기, 장비, 캐릭터)
- 멤버십 카드 (등급별 혜택)
- 이벤트 티켓
- 프로필 사진 NFT
- 디지털 예술품

## 폴더 구조

```
erc_edu/
├── contracts/              # Solidity 컨트랙트
│   ├── Step1_BasicERC20.sol
│   ├── Step2_MintableERC20.sol
│   ├── Step3_BurnableERC20.sol
│   ├── Step4_PausableERC20.sol
│   ├── Step5_BasicERC721.sol
│   ├── Step6_URIStorageERC721.sol
│   ├── Step7_EnumerableERC721.sol
│   └── Step8_CompleteERC721.sol
├── test/                   # 테스트 파일
│   ├── Step1_BasicERC20.test.js
│   ├── Step2_MintableERC20.test.js
│   └── ...
├── hardhat.config.js       # Hardhat 설정
├── package.json
└── README.md
```

## 추가 학습 자료

- [OpenZeppelin Documentation](https://docs.openzeppelin.com/contracts/)
- [ERC20 표준 (EIP-20)](https://eips.ethereum.org/EIPS/eip-20)
- [ERC721 표준 (EIP-721)](https://eips.ethereum.org/EIPS/eip-721)
- [Hardhat Documentation](https://hardhat.org/docs)

## 라이선스

MIT
