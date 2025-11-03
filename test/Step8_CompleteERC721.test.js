import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step8_CompleteERC721 - 완전한 NFT", function () {
  let nft;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("Step8_CompleteERC721");
    nft = await NFT.deploy();
    await nft.waitForDeployment();
  });

  describe("모든 기능 통합 테스트", function () {
    it("기본 NFT 기능이 작동해야 함", async function () {
      await nft.mint(addr1.address, "ipfs://test");

      expect(await nft.ownerOf(0)).to.equal(addr1.address);
      expect(await nft.balanceOf(addr1.address)).to.equal(1);
      expect(await nft.tokenURI(0)).to.equal("ipfs://test");
    });

    it("Enumerable 기능이 작동해야 함", async function () {
      await nft.mint(addr1.address, "uri1");
      await nft.mint(addr1.address, "uri2");

      expect(await nft.totalSupply()).to.equal(2);

      const tokens = await nft.tokensOfOwner(addr1.address);
      expect(tokens.length).to.equal(2);
    });

    it("Burnable 기능이 작동해야 함", async function () {
      await nft.mint(addr1.address, "uri1");

      await nft.connect(addr1).burn(0);

      expect(await nft.balanceOf(addr1.address)).to.equal(0);
      await expect(nft.ownerOf(0)).to.be.reverted;
    });

    it("Pausable 기능이 작동해야 함", async function () {
      await nft.mint(addr1.address, "uri1");

      // 일시 정지
      await nft.pause();

      // 전송 불가능
      await expect(
        nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.reverted;

      // 재개
      await nft.unpause();

      // 전송 가능
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);
      expect(await nft.ownerOf(0)).to.equal(addr2.address);
    });

    it("URI 업데이트가 가능해야 함", async function () {
      await nft.mint(addr1.address, "uri1");

      await nft.updateTokenURI(0, "uri2");

      expect(await nft.tokenURI(0)).to.equal("uri2");
    });
  });

  describe("실전 시나리오: 게임 아이템 NFT", function () {
    it("게임 아이템 발행, 강화, 거래, 소각 시나리오", async function () {
      // 1. 아이템 발행 (레벨 1 검)
      await nft.mint(addr1.address, "ipfs://sword-level1.json");
      expect(await nft.ownerOf(0)).to.equal(addr1.address);

      // 2. 아이템 강화 (레벨 2로 업그레이드)
      await nft.updateTokenURI(0, "ipfs://sword-level2.json");
      expect(await nft.tokenURI(0)).to.equal("ipfs://sword-level2.json");

      // 3. 아이템 거래 (addr1 -> addr2)
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);
      expect(await nft.ownerOf(0)).to.equal(addr2.address);

      // 4. 사용자가 보유한 모든 아이템 조회
      const items = await nft.tokensOfOwner(addr2.address);
      expect(items.length).to.equal(1);

      // 5. 아이템 소각 (더 이상 필요 없음)
      await nft.connect(addr2).burn(0);
      expect(await nft.balanceOf(addr2.address)).to.equal(0);
    });
  });

  describe("실전 시나리오: 멤버십 NFT", function () {
    it("멤버십 발급, 정지, 재개, 소각", async function () {
      // 1. 멤버십 NFT 발급
      await nft.mint(addr1.address, "ipfs://membership-gold.json");
      await nft.mint(addr2.address, "ipfs://membership-silver.json");

      expect(await nft.totalSupply()).to.equal(2);

      // 2. 보안 이슈 발생으로 긴급 정지
      await nft.pause();

      // 전송 불가능
      await expect(
        nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.reverted;

      // 3. 이슈 해결 후 재개
      await nft.unpause();

      // 4. 멤버십 등급 업그레이드
      await nft.updateTokenURI(1, "ipfs://membership-gold.json");

      // 5. 탈퇴 시 멤버십 NFT 소각
      await nft.connect(addr1).burn(0);
      expect(await nft.balanceOf(addr1.address)).to.equal(0);
    });
  });

  describe("실전 시나리오: 이벤트 티켓 NFT", function () {
    it("티켓 발급, 양도, 사용(소각)", async function () {
      // 1. 티켓 3장 발급
      await nft.mint(addr1.address, "ipfs://ticket-vip.json");
      await nft.mint(addr1.address, "ipfs://ticket-regular.json");
      await nft.mint(addr2.address, "ipfs://ticket-regular.json");

      // 2. addr1이 보유한 티켓 확인
      const addr1Tickets = await nft.tokensOfOwner(addr1.address);
      expect(addr1Tickets.length).to.equal(2);

      // 3. 티켓 양도 (addr1 -> addr2)
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);

      // 4. 이벤트 참석 시 티켓 사용 (소각)
      await nft.connect(addr2).burn(0);
      await nft.connect(addr2).burn(2);

      // 5. 남은 티켓 확인
      const remainingTickets = await nft.tokensOfOwner(addr2.address);
      expect(remainingTickets.length).to.equal(0);

      const addr1RemainingTickets = await nft.tokensOfOwner(addr1.address);
      expect(addr1RemainingTickets.length).to.equal(1);
    });
  });

  describe("실전 시나리오: 프로필 NFT", function () {
    it("프로필 NFT 발급, 업데이트, 전송 금지 해제", async function () {
      // 1. 프로필 NFT 발급
      await nft.mint(addr1.address, "ipfs://profile-avatar1.json");

      // 2. 프로필 이미지 변경 (URI 업데이트)
      await nft.updateTokenURI(0, "ipfs://profile-avatar2.json");
      expect(await nft.tokenURI(0)).to.equal("ipfs://profile-avatar2.json");

      // 3. 프로필 거래 활성화 전 일시 정지
      await nft.pause();
      await expect(
        nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.reverted;

      // 4. 거래 활성화
      await nft.unpause();
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);

      expect(await nft.ownerOf(0)).to.equal(addr2.address);
    });
  });

  describe("Burn 후 Enumerable 업데이트", function () {
    it("NFT 소각 시 totalSupply와 인덱스가 정확히 업데이트되어야 함", async function () {
      // 5개 발행
      for (let i = 0; i < 5; i++) {
        await nft.mint(addr1.address, `uri${i}`);
      }

      expect(await nft.totalSupply()).to.equal(5);

      // tokenId 2 소각
      await nft.connect(addr1).burn(2);

      expect(await nft.totalSupply()).to.equal(4);

      // 남은 NFT가 올바르게 조회되어야 함
      const tokens = await nft.tokensOfOwner(addr1.address);
      expect(tokens.length).to.equal(4);
      expect(tokens.map(Number)).to.not.include(2);
    });
  });

  describe("Pause 상태에서의 다양한 작업", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address, "uri1");
      await nft.pause();
    });

    it("Pause 상태에서도 mint는 가능해야 함", async function () {
      await expect(nft.mint(addr2.address, "uri2")).to.not.be.reverted;
    });

    it("Pause 상태에서 burn은 불가능해야 함", async function () {
      await expect(nft.connect(addr1).burn(0)).to.be.reverted;
    });

    it("Pause 상태에서도 조회는 가능해야 함", async function () {
      expect(await nft.ownerOf(0)).to.equal(addr1.address);
      expect(await nft.tokenURI(0)).to.equal("uri1");
      expect(await nft.balanceOf(addr1.address)).to.equal(1);
    });

    it("Pause 상태에서도 approve는 가능해야 함", async function () {
      await expect(nft.connect(addr1).approve(addr2.address, 0)).to.not.be.reverted;
    });
  });

  describe("종합 스트레스 테스트", function () {
    it("복잡한 시나리오를 처리할 수 있어야 함", async function () {
      // 1. 10개 NFT 발행
      for (let i = 0; i < 10; i++) {
        await nft.mint(addr1.address, `uri${i}`);
      }

      // 2. 일부 전송
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 1);

      // 3. 일부 소각
      await nft.connect(addr1).burn(5);
      await nft.connect(addr2).burn(0);

      // 4. 일시 정지 및 재개
      await nft.pause();
      await nft.unpause();

      // 5. URI 업데이트
      await nft.updateTokenURI(2, "updated-uri");

      // 6. 최종 상태 확인
      const addr1Tokens = await nft.tokensOfOwner(addr1.address);
      const addr2Tokens = await nft.tokensOfOwner(addr2.address);

      expect(addr1Tokens.length + addr2Tokens.length).to.equal(8); // 10 - 2 (burned)
      expect(await nft.totalSupply()).to.equal(8);
      expect(await nft.tokenURI(2)).to.equal("updated-uri");
    });
  });
});
