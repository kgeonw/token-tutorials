// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title Step6_URIStorageERC721
 * @dev ERC721 Step 2: 메타데이터(URI)가 있는 NFT
 *
 * 학습 목표:
 * - NFT 메타데이터 개념 이해
 * - tokenURI의 역할
 * - IPFS, HTTP 등 다양한 URI 사용
 *
 * 메타데이터(Metadata):
 * - NFT의 이미지, 이름, 설명 등의 정보
 * - JSON 형식으로 저장
 * - IPFS나 중앙 서버에 호스팅
 *
 * 예시 메타데이터 구조:
 * {
 *   "name": "My NFT #1",
 *   "description": "This is my first NFT",
 *   "image": "ipfs://Qm.../image.png",
 *   "attributes": [...]
 * }
 */
contract Step6_URIStorageERC721 is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    constructor() ERC721("MyNFT", "MNFT") Ownable(msg.sender) {}

    /**
     * @dev NFT를 발행하고 메타데이터 URI를 설정
     * @param to NFT를 받을 주소
     * @param uri 메타데이터 URI (예: ipfs://Qm.../metadata.json)
     * @return 발행된 토큰 ID
     */
    function mint(address to, string memory uri) public onlyOwner returns (uint256) {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        return tokenId;
    }

    /**
     * @dev 기존 NFT의 메타데이터 URI를 업데이트
     * @param tokenId 토큰 ID
     * @param uri 새로운 메타데이터 URI
     */
    function updateTokenURI(uint256 tokenId, string memory uri) public onlyOwner {
        _setTokenURI(tokenId, uri);
    }

    /**
     * @dev 현재까지 발행된 NFT 개수
     */
    function totalMinted() public view returns (uint256) {
        return _nextTokenId;
    }

    // 다음 함수들은 ERC721과 ERC721URIStorage 모두에서 정의되어 있어
    // 어느 것을 사용할지 명시해야 함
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
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
