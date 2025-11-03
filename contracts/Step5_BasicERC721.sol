// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step5_BasicERC721
 * @dev ERC721 Step 1: OpenZeppelin을 사용한 기본 NFT
 *
 * 학습 목표:
 * - ERC721 (NFT) 표준 이해
 * - ERC20과 ERC721의 차이점
 * - NFT minting 개념
 *
 * ERC721 특징:
 * - 각 토큰이 고유함 (tokenId로 구분)
 * - 대체 불가능 (Non-Fungible)
 * - 소유권 추적
 *
 * 기본 제공 기능:
 * - ownerOf(tokenId): 토큰 소유자 조회
 * - balanceOf(address): 특정 주소가 보유한 NFT 개수
 * - transferFrom(from, to, tokenId): NFT 전송
 * - approve(to, tokenId): 특정 NFT에 대한 전송 승인
 * - setApprovalForAll(operator, approved): 모든 NFT에 대한 승인
 */
contract Step5_BasicERC721 is ERC721, Ownable {
    // 다음에 발행될 토큰의 ID
    uint256 private _nextTokenId;

    /**
     * @dev 생성자
     */
    constructor() ERC721("MyNFT", "MNFT") Ownable(msg.sender) {}

    /**
     * @dev NFT를 발행하는 함수
     * @param to NFT를 받을 주소
     * @return 발행된 토큰 ID
     */
    function mint(address to) public onlyOwner returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        return tokenId;
    }

    /**
     * @dev 현재까지 발행된 NFT 개수 조회
     */
    function totalMinted() public view returns (uint256) {
        return _nextTokenId;
    }
}
