// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Pausable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step8_CompleteERC721
 * @dev ERC721 Step 4: 완전한 기능을 갖춘 NFT
 *
 * 학습 목표:
 * - 모든 OpenZeppelin ERC721 확장 조합
 * - 프로덕션 레벨의 NFT 컨트랙트 구조
 * - 다중 상속 패턴 이해
 *
 * 포함된 모든 기능:
 * 1. 기본 ERC721: NFT 표준 기능
 * 2. Enumerable: NFT 목록 조회
 * 3. URIStorage: 메타데이터 관리
 * 4. Pausable: 긴급 정지
 * 5. Burnable: NFT 소각
 * 6. Ownable: 소유권 관리
 *
 * 실전 활용 사례:
 * - 게임 아이템 NFT
 * - 프로필 NFT
 * - 멤버십 NFT
 * - 티켓 NFT
 */
contract Step8_CompleteERC721 is
    ERC721,
    ERC721Enumerable,
    ERC721URIStorage,
    ERC721Pausable,
    ERC721Burnable,
    Ownable
{
    uint256 private _nextTokenId;

    constructor() ERC721("MyNFT", "MNFT") Ownable(msg.sender) {}

    /**
     * @dev NFT 발행
     */
    function mint(address to, string memory uri) public onlyOwner returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        return tokenId;
    }

    /**
     * @dev 긴급 정지 (모든 NFT 전송 차단)
     */
    function pause() public onlyOwner {
        _pause();
    }

    /**
     * @dev 긴급 정지 해제
     */
    function unpause() public onlyOwner {
        _unpause();
    }

    /**
     * @dev 특정 주소가 소유한 모든 tokenId 조회
     */
    function tokensOfOwner(address owner) external view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);

        for (uint256 i = 0; i < tokenCount; i++) {
            tokenIds[i] = tokenOfOwnerByIndex(owner, i);
        }

        return tokenIds;
    }

    /**
     * @dev tokenURI 업데이트 (동적 NFT)
     */
    function updateTokenURI(uint256 tokenId, string memory uri) public onlyOwner {
        _setTokenURI(tokenId, uri);
    }

    // 필수 오버라이드 함수들
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable, ERC721Pausable)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }

    function _increaseBalance(address account, uint128 value)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._increaseBalance(account, value);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
