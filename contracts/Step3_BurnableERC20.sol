// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step3_BurnableERC20
 * @dev ERC20 Step 3: Burn 기능이 있는 ERC20 토큰
 *
 * 학습 목표:
 * - ERC20Burnable 확장 사용
 * - 토큰 소각(burn) 개념 이해
 * - burnFrom으로 다른 사람의 토큰 소각
 *
 * 새로운 기능:
 * - burn(uint256): 자신의 토큰을 소각
 * - burnFrom(address, uint256): 승인받은 토큰을 소각
 * - mint와 burn을 모두 가진 완전한 공급량 제어
 */
contract Step3_BurnableERC20 is ERC20, ERC20Burnable, Ownable {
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
     * @dev 새로운 토큰을 발행하는 함수
     * @param to 토큰을 받을 주소
     * @param amount 발행할 토큰 양
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    // ERC20Burnable에서 상속받은 기능들:
    // - burn(uint256 amount): 자신의 토큰 소각
    // - burnFrom(address account, uint256 amount): 승인받은 토큰 소각
}
