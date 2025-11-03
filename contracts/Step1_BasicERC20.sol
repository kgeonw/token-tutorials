// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/**
 * @title Step1_BasicERC20
 * @dev ERC20 Step 1: OpenZeppelin을 사용한 기본 ERC20 토큰
 *
 * 학습 목표:
 * - OpenZeppelin의 ERC20 컨트랙트 상속 방법 이해
 * - 생성자에서 토큰 정보 설정
 * - 초기 공급량을 배포자에게 할당
 *
 * OpenZeppelin ERC20이 제공하는 기본 기능:
 * - name(): 토큰 이름
 * - symbol(): 토큰 심볼
 * - decimals(): 소수점 (기본값 18)
 * - totalSupply(): 총 공급량
 * - balanceOf(address): 잔액 조회
 * - transfer(address, uint256): 토큰 전송
 * - approve(address, uint256): 지출 승인
 * - transferFrom(address, address, uint256): 대신 전송
 * - allowance(address, address): 승인된 금액 조회
 */
contract Step1_BasicERC20 is ERC20 {
    /**
     * @dev 생성자
     * @param initialSupply 초기 공급량 (decimals 적용 전, 예: 1000000 = 100만 토큰)
     *
     * ERC20 생성자에 토큰 이름과 심볼을 전달
     * _mint로 초기 공급량을 배포자에게 발행
     */
    constructor(uint256 initialSupply) ERC20("MyToken", "MTK") {
        // _mint(받는주소, 금액)
        // initialSupply에 decimals(18) 적용: initialSupply * 10^18
        _mint(msg.sender, initialSupply * 10 ** decimals());
    }
}
