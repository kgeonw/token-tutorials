import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step3_BurnableERC20 - Burn 기능", function () {
  let token;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("Step3_BurnableERC20");
    token = await Token.deploy(1000000);
    await token.waitForDeployment();
  });

  describe("Burning", function () {
    it("사용자가 자신의 토큰을 소각할 수 있어야 함", async function () {
      const initialBalance = await token.balanceOf(owner.address);
      const burnAmount = ethers.parseUnits("100", 18);

      await token.burn(burnAmount);

      expect(await token.balanceOf(owner.address)).to.equal(
        initialBalance - burnAmount
      );
    });

    it("토큰 소각 시 총 공급량이 감소해야 함", async function () {
      const initialSupply = await token.totalSupply();
      const burnAmount = ethers.parseUnits("500", 18);

      await token.burn(burnAmount);

      expect(await token.totalSupply()).to.equal(initialSupply - burnAmount);
    });

    it("잔액보다 많은 토큰은 소각할 수 없어야 함", async function () {
      const balance = await token.balanceOf(addr1.address);
      const burnAmount = balance + ethers.parseUnits("1", 18);

      await expect(token.connect(addr1).burn(burnAmount)).to.be.reverted;
    });
  });

  describe("BurnFrom", function () {
    beforeEach(async function () {
      // owner가 addr1에게 1000 토큰 전송
      await token.transfer(addr1.address, ethers.parseUnits("1000", 18));
    });

    it("승인받은 사용자가 다른 사람의 토큰을 소각할 수 있어야 함", async function () {
      const burnAmount = ethers.parseUnits("100", 18);

      // addr1이 addr2에게 소각 권한 승인
      await token.connect(addr1).approve(addr2.address, burnAmount);

      const initialBalance = await token.balanceOf(addr1.address);

      // addr2가 addr1의 토큰 소각
      await token.connect(addr2).burnFrom(addr1.address, burnAmount);

      expect(await token.balanceOf(addr1.address)).to.equal(
        initialBalance - burnAmount
      );
    });

    it("승인 없이는 다른 사람의 토큰을 소각할 수 없어야 함", async function () {
      const burnAmount = ethers.parseUnits("100", 18);

      await expect(
        token.connect(addr2).burnFrom(addr1.address, burnAmount)
      ).to.be.reverted;
    });

    it("승인된 양보다 많이 소각할 수 없어야 함", async function () {
      const approveAmount = ethers.parseUnits("100", 18);
      const burnAmount = ethers.parseUnits("200", 18);

      await token.connect(addr1).approve(addr2.address, approveAmount);

      await expect(
        token.connect(addr2).burnFrom(addr1.address, burnAmount)
      ).to.be.reverted;
    });

    it("소각 후 allowance가 감소해야 함", async function () {
      const approveAmount = ethers.parseUnits("200", 18);
      const burnAmount = ethers.parseUnits("100", 18);

      await token.connect(addr1).approve(addr2.address, approveAmount);
      await token.connect(addr2).burnFrom(addr1.address, burnAmount);

      expect(await token.allowance(addr1.address, addr2.address)).to.equal(
        approveAmount - burnAmount
      );
    });
  });

  describe("Mint와 Burn 조합", function () {
    it("발행과 소각을 반복할 수 있어야 함", async function () {
      const initialSupply = await token.totalSupply();

      // 1000 토큰 발행
      await token.mint(addr1.address, ethers.parseUnits("1000", 18));
      expect(await token.totalSupply()).to.equal(
        initialSupply + ethers.parseUnits("1000", 18)
      );

      // 500 토큰 소각
      await token.connect(addr1).burn(ethers.parseUnits("500", 18));
      expect(await token.totalSupply()).to.equal(
        initialSupply + ethers.parseUnits("500", 18)
      );
    });

    it("소유자가 발행하고 다른 사용자가 소각할 수 있어야 함", async function () {
      await token.mint(addr1.address, ethers.parseUnits("1000", 18));
      await token.connect(addr1).burn(ethers.parseUnits("200", 18));

      expect(await token.balanceOf(addr1.address)).to.equal(
        ethers.parseUnits("800", 18)
      );
    });
  });
});
