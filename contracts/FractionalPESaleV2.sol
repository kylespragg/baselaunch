// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FractionalPESaleV2
 * @notice Enhanced token sale with treasurer restrictions
 * @dev Automated sale - investors send ETH, receive FRPE
 * 
 * Key Features:
 * - Treasurer CANNOT buy (prevents circular transactions)
 * - Tracks all sales and investor contributions
 * - Configurable pricing
 * - Pause/resume functionality
 */

interface IFractionalPEToken {
    function isWhitelisted(address account) external view returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function treasurer() external view returns (address);
}

/// Custom errors
error BuyerNotWhitelisted(address buyer);
error TreasurerCannotBuy();
error SalePaused();
error ZeroPayment();
error InsufficientTokensAvailable(uint256 requested, uint256 available);
error NotTreasurer(address caller);
error WithdrawalFailed();
error TokenTransferFailed();
error InsufficientAllowance(uint256 required, uint256 available);
error BelowMinimumPurchase(uint256 sent, uint256 minimum);
error AboveMaximumPurchase(uint256 sent, uint256 maximum);

contract FractionalPESaleV2 {
    // ============ State Variables ============
    
    IFractionalPEToken public immutable token;
    address public immutable treasury;
    address public treasurer;
    
    uint256 public tokenPriceWei;
    uint256 public minPurchaseWei;
    uint256 public maxPurchaseWei;
    bool public saleActive;
    
    // Statistics
    uint256 public totalRaised;
    uint256 public totalTokensSold;
    uint256 public totalInvestors;
    
    // Investor tracking
    mapping(address => uint256) public tokensPurchased;
    mapping(address => uint256) public ethContributed;
    mapping(address => bool) public hasInvested;
    
    // ============ Events ============
    
    event TokensPurchased(
        address indexed buyer,
        uint256 ethAmount,
        uint256 tokenAmount,
        uint256 timestamp
    );
    event PriceUpdated(uint256 oldPrice, uint256 newPrice);
    event SaleStatusChanged(bool active);
    event FundsWithdrawn(address indexed to, uint256 amount);
    event TreasurerChanged(address indexed oldTreasurer, address indexed newTreasurer);
    event PurchaseLimitsUpdated(uint256 minWei, uint256 maxWei);
    
    // ============ Modifiers ============
    
    modifier onlyTreasurer() {
        if (msg.sender != treasurer) revert NotTreasurer(msg.sender);
        _;
    }
    
    modifier whenSaleActive() {
        if (!saleActive) revert SalePaused();
        _;
    }
    
    modifier notTreasurer() {
        // Block treasurer and treasury from buying
        if (msg.sender == treasurer || msg.sender == treasury) {
            revert TreasurerCannotBuy();
        }
        _;
    }
    
    // ============ Constructor ============
    
    constructor(
        address _token,
        address _treasury,
        uint256 _tokenPriceWei,
        uint256 _minPurchaseWei,
        uint256 _maxPurchaseWei
    ) {
        token = IFractionalPEToken(_token);
        treasury = _treasury;
        treasurer = msg.sender;
        tokenPriceWei = _tokenPriceWei;
        minPurchaseWei = _minPurchaseWei;
        maxPurchaseWei = _maxPurchaseWei;
        saleActive = true;
    }
    
    // ============ Purchase Functions ============
    
    /**
     * @notice Purchase tokens with ETH
     * @dev Buyer must be whitelisted, cannot be treasurer
     */
    function buyTokens() external payable whenSaleActive notTreasurer {
        if (msg.value == 0) revert ZeroPayment();
        if (msg.value < minPurchaseWei) revert BelowMinimumPurchase(msg.value, minPurchaseWei);
        if (maxPurchaseWei > 0 && msg.value > maxPurchaseWei) {
            revert AboveMaximumPurchase(msg.value, maxPurchaseWei);
        }
        
        // Check whitelist
        if (!token.isWhitelisted(msg.sender)) {
            revert BuyerNotWhitelisted(msg.sender);
        }
        
        // Calculate token amount
        uint256 tokenAmount = (msg.value * 1e18) / tokenPriceWei;
        
        // Check availability
        uint256 available = _availableTokens();
        if (available < tokenAmount) {
            revert InsufficientTokensAvailable(tokenAmount, available);
        }
        
        // Transfer tokens
        bool success = token.transferFrom(treasury, msg.sender, tokenAmount);
        if (!success) revert TokenTransferFailed();
        
        // Track first-time investors
        if (!hasInvested[msg.sender]) {
            hasInvested[msg.sender] = true;
            totalInvestors++;
        }
        
        // Update stats
        totalRaised += msg.value;
        totalTokensSold += tokenAmount;
        tokensPurchased[msg.sender] += tokenAmount;
        ethContributed[msg.sender] += msg.value;
        
        emit TokensPurchased(msg.sender, msg.value, tokenAmount, block.timestamp);
    }
    
    /**
     * @notice Receive ETH and auto-purchase (if eligible)
     */
    receive() external payable {
        if (saleActive && 
            msg.sender != treasurer && 
            msg.sender != treasury &&
            token.isWhitelisted(msg.sender) && 
            msg.value >= minPurchaseWei &&
            (maxPurchaseWei == 0 || msg.value <= maxPurchaseWei)
        ) {
            uint256 tokenAmount = (msg.value * 1e18) / tokenPriceWei;
            uint256 available = _availableTokens();
            
            if (available >= tokenAmount) {
                bool success = token.transferFrom(treasury, msg.sender, tokenAmount);
                if (success) {
                    if (!hasInvested[msg.sender]) {
                        hasInvested[msg.sender] = true;
                        totalInvestors++;
                    }
                    totalRaised += msg.value;
                    totalTokensSold += tokenAmount;
                    tokensPurchased[msg.sender] += tokenAmount;
                    ethContributed[msg.sender] += msg.value;
                    emit TokensPurchased(msg.sender, msg.value, tokenAmount, block.timestamp);
                }
            }
        }
    }
    
    // ============ View Functions ============
    
    function calculateTokenAmount(uint256 ethAmount) external view returns (uint256) {
        return (ethAmount * 1e18) / tokenPriceWei;
    }
    
    function calculateEthAmount(uint256 tokenAmount) external view returns (uint256) {
        return (tokenAmount * tokenPriceWei) / 1e18;
    }
    
    function availableTokens() external view returns (uint256) {
        return _availableTokens();
    }
    
    function _availableTokens() internal view returns (uint256) {
        uint256 balance = token.balanceOf(treasury);
        uint256 allowed = token.allowance(treasury, address(this));
        return balance < allowed ? balance : allowed;
    }
    
    function getBuyerInfo(address buyer) external view returns (
        uint256 tokens, 
        uint256 eth,
        bool isInvestor
    ) {
        return (tokensPurchased[buyer], ethContributed[buyer], hasInvested[buyer]);
    }
    
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    function getSaleStats() external view returns (
        uint256 raised,
        uint256 tokensSold,
        uint256 investors,
        uint256 available,
        uint256 price,
        bool isActive
    ) {
        return (
            totalRaised,
            totalTokensSold,
            totalInvestors,
            _availableTokens(),
            tokenPriceWei,
            saleActive
        );
    }
    
    /**
     * @notice Check if an address can buy tokens
     */
    function canBuy(address buyer) external view returns (bool, string memory) {
        if (buyer == treasurer || buyer == treasury) {
            return (false, "Treasurer cannot buy");
        }
        if (!saleActive) {
            return (false, "Sale is paused");
        }
        if (!token.isWhitelisted(buyer)) {
            return (false, "Not whitelisted");
        }
        if (_availableTokens() == 0) {
            return (false, "No tokens available");
        }
        return (true, "Eligible to buy");
    }
    
    // ============ Treasurer Functions ============
    
    function setTokenPrice(uint256 newPriceWei) external onlyTreasurer {
        uint256 oldPrice = tokenPriceWei;
        tokenPriceWei = newPriceWei;
        emit PriceUpdated(oldPrice, newPriceWei);
    }
    
    function setPurchaseLimits(uint256 _minWei, uint256 _maxWei) external onlyTreasurer {
        minPurchaseWei = _minWei;
        maxPurchaseWei = _maxWei;
        emit PurchaseLimitsUpdated(_minWei, _maxWei);
    }
    
    function setSaleActive(bool active) external onlyTreasurer {
        saleActive = active;
        emit SaleStatusChanged(active);
    }
    
    function withdrawFunds() external onlyTreasurer {
        uint256 balance = address(this).balance;
        (bool success, ) = treasury.call{value: balance}("");
        if (!success) revert WithdrawalFailed();
        emit FundsWithdrawn(treasury, balance);
    }
    
    function withdrawFundsTo(address to, uint256 amount) external onlyTreasurer {
        if (amount > address(this).balance) revert WithdrawalFailed();
        (bool success, ) = to.call{value: amount}("");
        if (!success) revert WithdrawalFailed();
        emit FundsWithdrawn(to, amount);
    }
    
    function transferTreasurer(address newTreasurer) external onlyTreasurer {
        address oldTreasurer = treasurer;
        treasurer = newTreasurer;
        emit TreasurerChanged(oldTreasurer, newTreasurer);
    }
}

