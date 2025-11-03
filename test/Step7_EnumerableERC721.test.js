import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step7_EnumerableERC721 - Enumerable 확장", function () {
  let nft;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("Step7_EnumerableERC721");
    nft = await NFT.deploy();
    await nft.waitForDeployment();
  });

  describe("totalSupply", function () {
    it("초기 totalSupply는 0이어야 함", async function () {
      expect(await nft.totalSupply()).to.equal(0);
    });

    it("NFT 발행 시 totalSupply가 증가해야 함", async function () {
      await nft.mint(addr1.address, "uri1");
      expect(await nft.totalSupply()).to.equal(1);

      await nft.mint(addr1.address, "uri2");
      expect(await nft.totalSupply()).to.equal(2);
    });

    it("여러 주소에 발행해도 totalSupply가 정확해야 함", async function () {
      await nft.mint(addr1.address, "uri1");
      await nft.mint(addr2.address, "uri2");
      await nft.mint(addr1.address, "uri3");

      expect(await nft.totalSupply()).to.equal(3);
    });
  });

  describe("tokenByIndex", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address, "uri1"); // tokenId 0
      await nft.mint(addr2.address, "uri2"); // tokenId 1
      await nft.mint(addr1.address, "uri3"); // tokenId 2
    });

    it("인덱스로 tokenId를 조회할 수 있어야 함", async function () {
      expect(await nft.tokenByIndex(0)).to.equal(0);
      expect(await nft.tokenByIndex(1)).to.equal(1);
      expect(await nft.tokenByIndex(2)).to.equal(2);
    });

    it("범위를 벗어난 인덱스 조회 시 실패해야 함", async function () {
      await expect(nft.tokenByIndex(999)).to.be.reverted;
    });

    it("모든 NFT를 순회할 수 있어야 함", async function () {
      const totalSupply = await nft.totalSupply();
      const allTokenIds = [];

      for (let i = 0; i < totalSupply; i++) {
        const tokenId = await nft.tokenByIndex(i);
        allTokenIds.push(Number(tokenId));
      }

      expect(allTokenIds).to.deep.equal([0, 1, 2]);
    });
  });

  describe("tokenOfOwnerByIndex", function () {
    beforeEach(async function () {
      // addr1에게 3개의 NFT 발행
      await nft.mint(addr1.address, "uri1"); // tokenId 0
      await nft.mint(addr1.address, "uri2"); // tokenId 1
      await nft.mint(addr1.address, "uri3"); // tokenId 2

      // addr2에게 2개의 NFT 발행
      await nft.mint(addr2.address, "uri4"); // tokenId 3
      await nft.mint(addr2.address, "uri5"); // tokenId 4
    });

    it("특정 주소의 N번째 NFT를 조회할 수 있어야 함", async function () {
      expect(await nft.tokenOfOwnerByIndex(addr1.address, 0)).to.equal(0);
      expect(await nft.tokenOfOwnerByIndex(addr1.address, 1)).to.equal(1);
      expect(await nft.tokenOfOwnerByIndex(addr1.address, 2)).to.equal(2);

      expect(await nft.tokenOfOwnerByIndex(addr2.address, 0)).to.equal(3);
      expect(await nft.tokenOfOwnerByIndex(addr2.address, 1)).to.equal(4);
    });

    it("범위를 벗어난 인덱스 조회 시 실패해야 함", async function () {
      await expect(nft.tokenOfOwnerByIndex(addr1.address, 99)).to.be.reverted;
    });

    it("NFT가 없는 주소 조회 시 실패해야 함", async function () {
      await expect(nft.tokenOfOwnerByIndex(owner.address, 0)).to.be.reverted;
    });
  });

  describe("tokensOfOwner (커스텀 함수)", function () {
    beforeEach(async function () {
      // addr1에게 5개의 NFT 발행
      for (let i = 0; i < 5; i++) {
        await nft.mint(addr1.address, `uri${i}`);
      }

      // addr2에게 3개의 NFT 발행
      for (let i = 5; i < 8; i++) {
        await nft.mint(addr2.address, `uri${i}`);
      }
    });

    it("주소가 소유한 모든 tokenId를 한 번에 조회할 수 있어야 함", async function () {
      const addr1Tokens = await nft.tokensOfOwner(addr1.address);
      const addr2Tokens = await nft.tokensOfOwner(addr2.address);

      expect(addr1Tokens.length).to.equal(5);
      expect(addr2Tokens.length).to.equal(3);

      // tokenId 확인
      expect(addr1Tokens.map(Number)).to.deep.equal([0, 1, 2, 3, 4]);
      expect(addr2Tokens.map(Number)).to.deep.equal([5, 6, 7]);
    });

    it("NFT가 없는 주소는 빈 배열을 반환해야 함", async function () {
      const tokens = await nft.tokensOfOwner(owner.address);
      expect(tokens.length).to.equal(0);
    });

    it("NFT 전송 후 정확히 업데이트되어야 함", async function () {
      // addr1이 tokenId 0을 addr2에게 전송
      await nft.connect(addr1).transferFrom(addr1.address, addr2.address, 0);

      const addr1Tokens = await nft.tokensOfOwner(addr1.address);
      const addr2Tokens = await nft.tokensOfOwner(addr2.address);

      expect(addr1Tokens.length).to.equal(4);
      expect(addr2Tokens.length).to.equal(4);

      // addr2가 tokenId 0을 소유하고 있어야 함
      expect(addr2Tokens.map(Number)).to.include(0);
    });
  });

  describe("실전 시나리오", function () {
    it("마켓플레이스: 사용자의 모든 NFT 표시", async function () {
      // 사용자에게 여러 NFT 발행
      await nft.mint(addr1.address, "ipfs://Qm1/");
      await nft.mint(addr1.address, "ipfs://Qm2/");
      await nft.mint(addr1.address, "ipfs://Qm3/");

      // 사용자의 모든 NFT 조회
      const tokens = await nft.tokensOfOwner(addr1.address);

      // 각 NFT의 메타데이터 조회
      const nftData = [];
      for (const tokenId of tokens) {
        const uri = await nft.tokenURI(tokenId);
        const owner = await nft.ownerOf(tokenId);
        nftData.push({ tokenId: Number(tokenId), uri, owner });
      }

      expect(nftData.length).to.equal(3);
      expect(nftData[0].uri).to.equal("ipfs://Qm1/");
      expect(nftData[1].uri).to.equal("ipfs://Qm2/");
      expect(nftData[2].uri).to.equal("ipfs://Qm3/");
    });

    it("갤러리: 모든 NFT 목록 표시", async function () {
      // 여러 사용자에게 NFT 발행
      await nft.mint(addr1.address, "uri1");
      await nft.mint(addr2.address, "uri2");
      await nft.mint(addr1.address, "uri3");

      const totalSupply = Number(await nft.totalSupply());
      const allNFTs = [];

      // 모든 NFT 순회
      for (let i = 0; i < totalSupply; i++) {
        const tokenId = await nft.tokenByIndex(i);
        const owner = await nft.ownerOf(tokenId);
        const uri = await nft.tokenURI(tokenId);
        allNFTs.push({ tokenId: Number(tokenId), owner, uri });
      }

      expect(allNFTs.length).to.equal(3);
      expect(allNFTs[0].owner).to.equal(addr1.address);
      expect(allNFTs[1].owner).to.equal(addr2.address);
      expect(allNFTs[2].owner).to.equal(addr1.address);
    });

    it("에어드랍: 특정 컬렉션 보유자 확인", async function () {
      // 다양한 사용자에게 NFT 발행
      await nft.mint(addr1.address, "uri1");
      await nft.mint(addr1.address, "uri2");
      await nft.mint(addr2.address, "uri3");

      // addr1이 2개 이상 보유하고 있는지 확인
      const addr1Balance = await nft.balanceOf(addr1.address);
      const isEligible = addr1Balance >= 2;

      expect(isEligible).to.equal(true);

      // addr1의 모든 NFT 조회
      const tokens = await nft.tokensOfOwner(addr1.address);
      expect(tokens.length).to.equal(2);
    });
  });

  describe("Gas 효율성 비교", function () {
    it("대량 발행 시 정상 작동해야 함", async function () {
      // 10개의 NFT 발행
      for (let i = 0; i < 10; i++) {
        await nft.mint(addr1.address, `uri${i}`);
      }

      const tokens = await nft.tokensOfOwner(addr1.address);
      expect(tokens.length).to.equal(10);

      const totalSupply = await nft.totalSupply();
      expect(totalSupply).to.equal(10);
    });
  });
});
