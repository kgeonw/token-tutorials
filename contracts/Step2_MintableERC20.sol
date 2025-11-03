// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step2_MintableERC20
 * @dev ERC20 Step 2: Minting 기능이 있는 ERC20 토큰
 *
 * 학습 목표:
 * - Ownable 컨트랙트를 통한 접근 제어
 * - mint 함수로 새로운 토큰 발행
 * - onlyOwner 제어자(modifier) 사용
 *
 * 새로운 기능:
 * - mint(address, uint256): 소유자만 새 토큰을 발행할 수 있음
 * - Ownable을 상속하여 소유권 관리
 */
contract Step2_MintableERC20 is ERC20, Ownable {
    /**
     * @dev 생성자
     * @param initialSupply 초기 공급량
     *
     * Ownable(msg.sender)로 배포자를 소유자로 설정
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
     *
     * onlyOwner: 오직 소유자만 이 함수를 호출할 수 있음
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
