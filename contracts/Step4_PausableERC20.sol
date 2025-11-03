// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step4_PausableERC20
 * @dev ERC20 Step 4: Pausable 기능이 있는 완전한 ERC20 토큰
 *
 * 학습 목표:
 * - Pausable 패턴 이해
 * - 긴급 상황 대응 메커니즘
 * - 여러 OpenZeppelin 확장 조합
 *
 * 새로운 기능:
 * - pause(): 모든 토큰 전송을 일시 정지
 * - unpause(): 일시 정지 해제
 * - whenNotPaused: 일시 정지되지 않았을 때만 실행
 *
 * 이것은 완전한 ERC20 토큰으로:
 * - 기본 ERC20 기능 (transfer, approve 등)
 * - Minting (토큰 발행)
 * - Burning (토큰 소각)
 * - Pausable (일시 정지)
 * - Ownable (소유권 관리)
 */
contract Step4_PausableERC20 is ERC20, ERC20Burnable, ERC20Pausable, Ownable {
    /**
     * @dev 생성자
     * @param initialSupply 초기 공급량
     */
    constructor(uint256 initialSupply)
        ERC20("MyToken", "MTK")
        Ownable(msg.sender)
    {
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }

    /**
     * @dev 토큰 발행
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    /**
     * @dev 토큰 전송 일시 정지
     * 긴급 상황이나 업그레이드 시 사용
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev 토큰 전송 재개
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev _update 함수 오버라이드
     * ERC20Pausable이 일시 정지 상태를 체크하도록 함
     */
    function _update(address from, address to, uint256 value)
        internal
        override(ERC20, ERC20Pausable)
    {
        super._update(from, to, value);
    }
}
