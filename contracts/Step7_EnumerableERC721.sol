// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step7_EnumerableERC721
 * @dev ERC721 Step 3: Enumerable 확장이 있는 NFT
 *
 * 학습 목표:
 * - ERC721Enumerable의 필요성 이해
 * - 특정 주소가 소유한 모든 NFT 조회
 * - 전체 NFT 목록 관리
 *
 * ERC721Enumerable이 제공하는 기능:
 * - totalSupply(): 전체 발행된 NFT 개수
 * - tokenByIndex(index): 인덱스로 tokenId 조회
 * - tokenOfOwnerByIndex(owner, index): 특정 소유자의 N번째 NFT 조회
 *
 * 주의사항:
 * - Gas 비용이 더 많이 듭니다 (추가 저장소 사용)
 * - 대량 발행 시 비용 증가
 * - 실제 프로젝트에서는 필요성을 잘 판단해야 함
 */
contract Step7_EnumerableERC721 is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable {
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
     * @dev 특정 주소가 소유한 모든 tokenId를 배열로 반환
     * @param owner 조회할 주소
     * @return tokenIds 소유한 모든 tokenId 배열
     *
     * 이 함수는 ERC721Enumerable에는 없지만 매우 유용함
     */
    function tokensOfOwner(address owner) external view returns (uint256[] memory) {
        uint256 tokenCount = balanceOf(owner);
        uint256[] memory tokenIds = new uint256[](tokenCount);

        for (uint256 i = 0; i < tokenCount; i++) {
            tokenIds[i] = tokenOfOwnerByIndex(owner, i);
        }

        return tokenIds;
    }

    // 필수 오버라이드 함수들
    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721, ERC721Enumerable)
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
