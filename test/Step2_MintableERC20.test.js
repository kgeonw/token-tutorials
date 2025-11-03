import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step2_MintableERC20 - Minting 기능", function () {
  let token;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("Step2_MintableERC20");
    token = await Token.deploy(1000000);
    await token.waitForDeployment();
  });

  describe("배포", function () {
    it("올바른 소유자가 설정되어야 함", async function () {
      expect(await token.owner()).to.equal(owner.address);
    });

    it("초기 공급량이 소유자에게 할당되어야 함", async function () {
      const expectedSupply = ethers.parseUnits("1000000", 18);
      expect(await token.balanceOf(owner.address)).to.equal(expectedSupply);
    });
  });

  describe("Minting", function () {
    it("소유자가 새 토큰을 발행할 수 있어야 함", async function () {
      const mintAmount = ethers.parseUnits("1000", 18);
      await token.mint(addr1.address, mintAmount);

      expect(await token.balanceOf(addr1.address)).to.equal(mintAmount);
    });

    it("토큰 발행 시 총 공급량이 증가해야 함", async function () {
      const initialSupply = await token.totalSupply();
      const mintAmount = ethers.parseUnits("500", 18);

      await token.mint(addr1.address, mintAmount);

      expect(await token.totalSupply()).to.equal(initialSupply + mintAmount);
    });

    it("소유자가 아닌 계정은 토큰을 발행할 수 없어야 함", async function () {
      const mintAmount = ethers.parseUnits("100", 18);

      await expect(
        token.connect(addr1).mint(addr2.address, mintAmount)
      ).to.be.reverted;
    });

    it("여러 번 발행할 수 있어야 함", async function () {
      await token.mint(addr1.address, ethers.parseUnits("100", 18));
      await token.mint(addr2.address, ethers.parseUnits("200", 18));

      expect(await token.balanceOf(addr1.address)).to.equal(
        ethers.parseUnits("100", 18)
      );
      expect(await token.balanceOf(addr2.address)).to.equal(
        ethers.parseUnits("200", 18)
      );
    });
  });

  describe("소유권", function () {
    it("소유권을 이전할 수 있어야 함", async function () {
      await token.transferOwnership(addr1.address);
      expect(await token.owner()).to.equal(addr1.address);
    });

    it("새 소유자가 토큰을 발행할 수 있어야 함", async function () {
      await token.transferOwnership(addr1.address);
      await token.connect(addr1).mint(addr2.address, ethers.parseUnits("500", 18));

      expect(await token.balanceOf(addr2.address)).to.equal(
        ethers.parseUnits("500", 18)
      );
    });

    it("이전 소유자는 토큰을 발행할 수 없어야 함", async function () {
      await token.transferOwnership(addr1.address);

      await expect(
        token.mint(addr2.address, ethers.parseUnits("100", 18))
      ).to.be.reverted;
    });
  });
});
