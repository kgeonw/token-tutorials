import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step1_BasicERC20 - 기본 ERC20 토큰", function () {
  let token;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("Step1_BasicERC20");
    // 초기 공급량: 1,000,000 토큰
    token = await Token.deploy(1000000);
    await token.waitForDeployment();
  });

  describe("배포", function () {
    it("올바른 이름과 심볼을 가져야 함", async function () {
      expect(await token.name()).to.equal("MyToken");
      expect(await token.symbol()).to.equal("MTK");
    });

    it("Decimals가 18이어야 함", async function () {
      expect(await token.decimals()).to.equal(18);
    });

    it("총 공급량이 올바르게 설정되어야 함", async function () {
      const expectedSupply = ethers.parseUnits("1000000", 18);
      expect(await token.totalSupply()).to.equal(expectedSupply);
    });

    it("배포자가 모든 토큰을 보유해야 함", async function () {
      const ownerBalance = await token.balanceOf(owner.address);
      expect(await token.totalSupply()).to.equal(ownerBalance);
    });
  });

  describe("트랜잭션", function () {
    it("계정 간 토큰 전송이 가능해야 함", async function () {
      // owner -> addr1로 50토큰 전송
      await token.transfer(addr1.address, ethers.parseUnits("50", 18));
      const addr1Balance = await token.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseUnits("50", 18));

      // addr1 -> addr2로 50토큰 전송
      await token.connect(addr1).transfer(addr2.address, ethers.parseUnits("50", 18));
      const addr2Balance = await token.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(ethers.parseUnits("50", 18));
    });

    it("잔액이 부족하면 실패해야 함", async function () {
      const initialOwnerBalance = await token.balanceOf(owner.address);

      // addr1(잔액 0)이 1토큰 전송 시도 -> 실패
      await expect(
        token.connect(addr1).transfer(owner.address, ethers.parseUnits("1", 18))
      ).to.be.reverted;

      // owner 잔액은 변하지 않아야 함
      expect(await token.balanceOf(owner.address)).to.equal(initialOwnerBalance);
    });

    it("전송 후 잔액이 정확히 업데이트되어야 함", async function () {
      const initialOwnerBalance = await token.balanceOf(owner.address);

      // owner -> addr1, addr2로 각각 100, 50토큰 전송
      await token.transfer(addr1.address, ethers.parseUnits("100", 18));
      await token.transfer(addr2.address, ethers.parseUnits("50", 18));

      const finalOwnerBalance = await token.balanceOf(owner.address);
      expect(finalOwnerBalance).to.equal(initialOwnerBalance - ethers.parseUnits("150", 18));

      const addr1Balance = await token.balanceOf(addr1.address);
      expect(addr1Balance).to.equal(ethers.parseUnits("100", 18));

      const addr2Balance = await token.balanceOf(addr2.address);
      expect(addr2Balance).to.equal(ethers.parseUnits("50", 18));
    });
  });

  describe("Allowance", function () {
    it("승인 후 대신 전송이 가능해야 함", async function () {
      // owner가 addr1에게 100토큰 지출 승인
      await token.approve(addr1.address, ethers.parseUnits("100", 18));

      // addr1이 owner의 토큰을 addr2에게 전송
      await token.connect(addr1).transferFrom(
        owner.address,
        addr2.address,
        ethers.parseUnits("100", 18)
      );

      expect(await token.balanceOf(addr2.address)).to.equal(ethers.parseUnits("100", 18));
    });

    it("승인된 금액을 초과하면 실패해야 함", async function () {
      // owner가 addr1에게 50토큰만 승인
      await token.approve(addr1.address, ethers.parseUnits("50", 18));

      // addr1이 100토큰 전송 시도 -> 실패
      await expect(
        token.connect(addr1).transferFrom(
          owner.address,
          addr2.address,
          ethers.parseUnits("100", 18)
        )
      ).to.be.reverted;
    });

    it("승인 금액을 조회할 수 있어야 함", async function () {
      await token.approve(addr1.address, ethers.parseUnits("100", 18));

      expect(await token.allowance(owner.address, addr1.address))
        .to.equal(ethers.parseUnits("100", 18));
    });
  });
});
