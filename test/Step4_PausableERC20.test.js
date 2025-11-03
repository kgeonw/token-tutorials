import { expect } from "chai";
import { ethers } from "hardhat";

describe("Step4_PausableERC20 - Pausable 기능", function () {
  let token;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("Step4_PausableERC20");
    token = await Token.deploy(1000000);
    await token.waitForDeployment();

    // 테스트를 위해 addr1에게 일부 토큰 전송
    await token.transfer(addr1.address, ethers.parseUnits("1000", 18));
  });

  describe("Pause 기능", function () {
    it("초기 상태는 paused가 false여야 함", async function () {
      expect(await token.paused()).to.equal(false);
    });

    it("소유자가 토큰을 일시 정지할 수 있어야 함", async function () {
      await token.pause();
      expect(await token.paused()).to.equal(true);
    });

    it("소유자가 아닌 사람은 일시 정지할 수 없어야 함", async function () {
      await expect(token.connect(addr1).pause()).to.be.reverted;
    });

    it("일시 정지 상태에서는 토큰 전송이 불가능해야 함", async function () {
      await token.pause();

      await expect(
        token.transfer(addr1.address, ethers.parseUnits("100", 18))
      ).to.be.reverted;
    });

    it("일시 정지 상태에서는 transferFrom도 불가능해야 함", async function () {
      // addr1이 addr2에게 승인
      await token.connect(addr1).approve(addr2.address, ethers.parseUnits("100", 18));

      // 토큰 일시 정지
      await token.pause();

      // transferFrom 실행 시도
      await expect(
        token.connect(addr2).transferFrom(
          addr1.address,
          addr2.address,
          ethers.parseUnits("50", 18)
        )
      ).to.be.reverted;
    });
  });

  describe("Unpause 기능", function () {
    beforeEach(async function () {
      await token.pause();
    });

    it("소유자가 일시 정지를 해제할 수 있어야 함", async function () {
      await token.unpause();
      expect(await token.paused()).to.equal(false);
    });

    it("소유자가 아닌 사람은 일시 정지를 해제할 수 없어야 함", async function () {
      await expect(token.connect(addr1).unpause()).to.be.reverted;
    });

    it("일시 정지 해제 후 토큰 전송이 가능해야 함", async function () {
      await token.unpause();

      await expect(
        token.transfer(addr1.address, ethers.parseUnits("100", 18))
      ).to.not.be.reverted;
    });
  });

  describe("Pause 상태에서의 다른 기능들", function () {
    beforeEach(async function () {
      await token.pause();
    });

    it("일시 정지 상태에서도 mint는 가능해야 함", async function () {
      // mint는 from이 address(0)이므로 pause 영향을 받지 않음
      await expect(
        token.mint(addr2.address, ethers.parseUnits("100", 18))
      ).to.not.be.reverted;
    });

    it("일시 정지 상태에서 burn은 불가능해야 함", async function () {
      await expect(
        token.connect(addr1).burn(ethers.parseUnits("10", 18))
      ).to.be.reverted;
    });

    it("일시 정지 상태에서도 approve는 가능해야 함", async function () {
      await expect(
        token.connect(addr1).approve(addr2.address, ethers.parseUnits("100", 18))
      ).to.not.be.reverted;
    });

    it("일시 정지 상태에서도 잔액 조회는 가능해야 함", async function () {
      const balance = await token.balanceOf(addr1.address);
      expect(balance).to.equal(ethers.parseUnits("1000", 18));
    });
  });

  describe("실전 시나리오", function () {
    it("긴급 상황 대응: 일시 정지 후 mint하고 재개", async function () {
      // 1. 긴급 상황 발생으로 일시 정지
      await token.pause();

      // 2. 전송 불가능 확인
      await expect(
        token.transfer(addr1.address, ethers.parseUnits("100", 18))
      ).to.be.reverted;

      // 3. 문제 해결을 위해 새 토큰 발행
      await token.mint(addr2.address, ethers.parseUnits("500", 18));

      // 4. 정상화 후 재개
      await token.unpause();

      // 5. 정상 작동 확인
      await token.transfer(addr1.address, ethers.parseUnits("100", 18));
      expect(await token.balanceOf(addr1.address)).to.equal(
        ethers.parseUnits("1100", 18)
      );
    });

    it("여러 번 일시 정지와 재개를 반복할 수 있어야 함", async function () {
      // 첫 번째 일시 정지
      await token.pause();
      expect(await token.paused()).to.equal(true);

      // 재개
      await token.unpause();
      expect(await token.paused()).to.equal(false);

      // 두 번째 일시 정지
      await token.pause();
      expect(await token.paused()).to.equal(true);

      // 재개
      await token.unpause();
      expect(await token.paused()).to.equal(false);
    });
  });
});
