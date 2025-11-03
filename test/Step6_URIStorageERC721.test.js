import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step6_URIStorageERC721 - URI Storage (메타데이터)", function () {
  let nft;
  let owner;
  let addr1;

  const sampleURI1 = "ipfs://QmTest1/metadata.json";
  const sampleURI2 = "https://example.com/nft/1.json";
  const sampleURI3 = "ipfs://QmTest3/metadata.json";

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const NFT = await ethers.getContractFactory("Step6_URIStorageERC721");
    nft = await NFT.deploy();
    await nft.waitForDeployment();
  });

  describe("메타데이터 설정", function () {
    it("NFT 발행 시 URI를 설정할 수 있어야 함", async function () {
      await nft.mint(addr1.address, sampleURI1);

      expect(await nft.tokenURI(0)).to.equal(sampleURI1);
    });

    it("여러 NFT가 각각 다른 URI를 가질 수 있어야 함", async function () {
      await nft.mint(addr1.address, sampleURI1);
      await nft.mint(addr1.address, sampleURI2);
      await nft.mint(addr1.address, sampleURI3);

      expect(await nft.tokenURI(0)).to.equal(sampleURI1);
      expect(await nft.tokenURI(1)).to.equal(sampleURI2);
      expect(await nft.tokenURI(2)).to.equal(sampleURI3);
    });

    it("IPFS URI를 사용할 수 있어야 함", async function () {
      const ipfsURI = "ipfs://QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG/metadata.json";
      await nft.mint(addr1.address, ipfsURI);

      expect(await nft.tokenURI(0)).to.equal(ipfsURI);
    });

    it("HTTP URI를 사용할 수 있어야 함", async function () {
      const httpURI = "https://api.example.com/nft/1";
      await nft.mint(addr1.address, httpURI);

      expect(await nft.tokenURI(0)).to.equal(httpURI);
    });
  });

  describe("URI 업데이트", function () {
    beforeEach(async function () {
      await nft.mint(addr1.address, sampleURI1);
    });

    it("소유자가 URI를 업데이트할 수 있어야 함", async function () {
      const newURI = "ipfs://QmNewMetadata/1.json";
      await nft.updateTokenURI(0, newURI);

      expect(await nft.tokenURI(0)).to.equal(newURI);
    });

    it("소유자가 아닌 사람은 URI를 업데이트할 수 없어야 함", async function () {
      const newURI = "ipfs://QmNewMetadata/1.json";

      await expect(
        nft.connect(addr1).updateTokenURI(0, newURI)
      ).to.be.reverted;
    });

    it("여러 번 URI를 업데이트할 수 있어야 함", async function () {
      await nft.updateTokenURI(0, sampleURI2);
      expect(await nft.tokenURI(0)).to.equal(sampleURI2);

      await nft.updateTokenURI(0, sampleURI3);
      expect(await nft.tokenURI(0)).to.equal(sampleURI3);
    });
  });

  describe("메타데이터 조회", function () {
    it("존재하지 않는 토큰의 URI 조회 시 실패해야 함", async function () {
      await expect(nft.tokenURI(999)).to.be.reverted;
    });

    it("NFT 전송 후에도 URI는 유지되어야 함", async function () {
      await nft.mint(addr1.address, sampleURI1);

      // addr1이 owner에게 NFT 전송
      await nft.connect(addr1).transferFrom(addr1.address, owner.address, 0);

      // 전송 후에도 URI는 변경되지 않음
      expect(await nft.tokenURI(0)).to.equal(sampleURI1);
    });
  });

  describe("실전 시나리오", function () {
    it("게임 아이템 NFT: 레벨업 시 메타데이터 변경", async function () {
      // 레벨 1 아이템 발행
      const level1URI = "ipfs://Qm.../level1.json";
      await nft.mint(addr1.address, level1URI);

      expect(await nft.tokenURI(0)).to.equal(level1URI);

      // 레벨업 -> 메타데이터 업데이트
      const level2URI = "ipfs://Qm.../level2.json";
      await nft.updateTokenURI(0, level2URI);

      expect(await nft.tokenURI(0)).to.equal(level2URI);
    });

    it("프로필 사진 NFT: 이미지 변경", async function () {
      // 초기 프로필 사진
      const profileURI1 = "ipfs://Qm.../profile1.json";
      await nft.mint(addr1.address, profileURI1);

      // 사용자가 프로필 사진 변경 요청
      const profileURI2 = "ipfs://Qm.../profile2.json";
      await nft.updateTokenURI(0, profileURI2);

      expect(await nft.tokenURI(0)).to.equal(profileURI2);
    });

    it("컬렉션 NFT: 여러 NFT를 순차적으로 발행", async function () {
      const baseURI = "https://api.mynft.com/metadata/";

      // NFT 컬렉션 발행 (0-4번)
      for (let i = 0; i < 5; i++) {
        await nft.mint(addr1.address, `${baseURI}${i}.json`);
      }

      // 각 NFT가 올바른 URI를 가지는지 확인
      for (let i = 0; i < 5; i++) {
        expect(await nft.tokenURI(i)).to.equal(`${baseURI}${i}.json`);
      }

      expect(await nft.balanceOf(addr1.address)).to.equal(5);
    });
  });

  describe("보안", function () {
    it("빈 URI로 NFT를 발행할 수 있어야 함", async function () {
      await nft.mint(addr1.address, "");
      // 빈 URI도 허용됨 (나중에 업데이트 가능)
      expect(await nft.tokenURI(0)).to.equal("");
    });

    it("긴 URI도 처리할 수 있어야 함", async function () {
      const longURI = "ipfs://" + "a".repeat(200);
      await nft.mint(addr1.address, longURI);

      expect(await nft.tokenURI(0)).to.equal(longURI);
    });
  });
});
