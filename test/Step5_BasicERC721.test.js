import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step5_BasicERC721 - 기본 NFT", function () {
  let nft;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("Step5_BasicERC721");
    nft = await NFT.deploy();
    await nft.waitForDeployment();
  });

  describe("배포", function () {
    it("올바른 이름과 심볼을 가져야 함", async function () {
      expect(await nft.name()).to.equal("MyNFT");
      expect(await nft.symbol()).to.equal("MNFT");
    });

    it("소유자가 올바르게 설정되어야 함", async function () {
      expect(await nft.owner()).to.equal(owner.address);
    });

    it("초기 totalMinted는 0이어야 함", async function () {
      expect(await nft.totalMinted()).to.equal(0);
    });
  });

  describe("Minting", function () {
    it("소유자가 NFT를 발행할 수 있어야 함", async function () {
      await nft.mint(addr1.address);

      expect(await nft.balanceOf(addr1.address)).to.equal(1);
      expect(await nft.ownerOf(0)).to.equal(addr1.address);
    });

    it("소유자가 아닌 사람은 NFT를 발행할 수 없어야 함", async function () {
      await expect(nft.connect(addr1).mint(addr2.address)).to.be.reverted;
    });

    it("여러 NFT를 발행할 수 있어야 함", async function () {
      await nft.mint(addr1.address);
      await nft.mint(addr1.address);
      await nft.mint(addr2.address);

      expect(await nft.balanceOf(addr1.address)).to.equal(2);
      expect(await nft.balanceOf(addr2.address)).to.equal(1);
      expect(await nft.totalMinted()).to.equal(3);
    });

    it("각 NFT는 고유한 tokenId를 가져야 함", async function () {
      await nft.mint(addr1.address);
      await nft.mint(addr1.address);

      expect(await nft.ownerOf(0)).to.equal(addr1.address);
      expect(await nft.ownerOf(1)).to.equal(addr1.address);
    });
  });

  describe("소유권 조회", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address); // tokenId 0
      await nft.mint(addr2.address); // tokenId 1
    });

    it("ownerOf로 NFT 소유자를 조회할 수 있어야 함", async function () {
      expect(await nft.ownerOf(0)).to.equal(addr1.address);
      expect(await nft.ownerOf(1)).to.equal(addr2.address);
    });

    it("balanceOf로 주소가 보유한 NFT 개수를 조회할 수 있어야 함", async function () {
      expect(await nft.balanceOf(addr1.address)).to.equal(1);
      expect(await nft.balanceOf(addr2.address)).to.equal(1);
      expect(await nft.balanceOf(owner.address)).to.equal(0);
    });

    it("존재하지 않는 tokenId 조회 시 실패해야 함", async function () {
      await expect(nft.ownerOf(999)).to.be.reverted;
    });
  });

  describe("전송", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address); // tokenId 0
    });

    it("NFT 소유자가 자신의 NFT를 전송할 수 있어야 함", async function () {
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);

      expect(await nft.ownerOf(0)).to.equal(addr2.address);
      expect(await nft.balanceOf(addr1.address)).to.equal(0);
      expect(await nft.balanceOf(addr2.address)).to.equal(1);
    });

    it("소유자가 아닌 사람은 NFT를 전송할 수 없어야 함", async function () {
      await expect(
        nft.connect(addr2).transferFrom(addr1.address, addr2.address, 0)
      ).to.be.reverted;
    });

    it("safeTransferFrom을 사용할 수 있어야 함", async function () {
      await nft.connect(addr1)["safeTransferFrom(address,address,uint256)"](
        addr1.address,
        addr2.address,
        0
      );

      expect(await nft.ownerOf(0)).to.equal(addr2.address);
    });
  });

  describe("Approval", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address); // tokenId 0
    });

    it("NFT 소유자가 다른 주소에게 승인할 수 있어야 함", async function () {
      await nft.connect(addr1).approve(addr2.address, 0);

      expect(await nft.getApproved(0)).to.equal(addr2.address);
    });

    it("승인받은 주소가 NFT를 전송할 수 있어야 함", async function () {
      await nft.connect(addr1).approve(addr2.address, 0);
      await nft.connect(addr2).transferFrom(addr1.address, owner.address, 0);

      expect(await nft.ownerOf(0)).to.equal(owner.address);
    });

    it("setApprovalForAll로 모든 NFT에 대한 승인을 설정할 수 있어야 함", async function () {
      await nft.mint(addr1.address); // tokenId 1

      await nft.connect(addr1).setApprovalForAll(addr2.address, true);

      // addr2가 addr1의 모든 NFT를 전송할 수 있음
      await nft.connect(addr2).transferFrom(addr1.address, owner.address, 0);
      await nft.connect(addr2).transferFrom(addr1.address, owner.address, 1);

      expect(await nft.balanceOf(owner.address)).to.equal(2);
    });

    it("승인 취소가 가능해야 함", async function () {
      await nft.connect(addr1).setApprovalForAll(addr2.address, true);
      expect(await nft.isApprovedForAll(addr1.address, addr2.address)).to.equal(true);

      await nft.connect(addr1).setApprovalForAll(addr2.address, false);
      expect(await nft.isApprovedForAll(addr1.address, addr2.address)).to.equal(false);
    });
  });
});
