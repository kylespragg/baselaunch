// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FractionalPESale
 * @notice Automated token sale contract for FractionalPE
 * @dev Allows whitelisted investors to purchase FRPE tokens with ETH
 * 
 * Hierarchy:
 * - Treasurer (Owner): Full control - set prices, pause sales, withdraw funds
 * - Investors: Can purchase tokens if whitelisted
 * 
 * Flow:
 * 1. Investor sends ETH to buyTokens()
 * 2. Contract checks whitelist status
 * 3. Calculates token amount based on price
 * 4. Transfers tokens from treasury to investor
 * 5. ETH stored in contract (treasurer can withdraw)
 */

interface IFractionalPEToken {
    function isWhitelisted(address account) external view returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
}

/// @notice Thrown when buyer is not whitelisted
error BuyerNotWhitelisted(address buyer);

/// @notice Thrown when sale is paused
error SalePaused();

/// @notice Thrown when ETH amount is zero
error ZeroPayment();

/// @notice Thrown when not enough tokens available
error InsufficientTokensAvailable(uint256 requested, uint256 available);

/// @notice Thrown when caller is not treasurer
error NotTreasurer(address caller);

/// @notice Thrown when withdrawal fails
error WithdrawalFailed();

/// @notice Thrown when token transfer fails
error TokenTransferFailed();

/// @notice Thrown when allowance is insufficient
error InsufficientAllowance(uint256 required, uint256 available);

contract FractionalPESale {
    // ============ State Variables ============
    
    /// @notice The FRPE token contract
    IFractionalPEToken public immutable token;
    
    /// @notice Treasury wallet (receives tokens from, sends ETH to)
    address public immutable treasury;
    
    /// @notice Treasurer address (admin controls)
    address public treasurer;
    
    /// @notice Price per token in wei (e.g., 0.0001 ETH = 100000000000000 wei)
    uint256 public tokenPriceWei;
    
    /// @notice Is the sale currently active?
    bool public saleActive;
    
    /// @notice Total ETH raised
    uint256 public totalRaised;
    
    /// @notice Total tokens sold
    uint256 public totalTokensSold;
    
    /// @notice Mapping of investor purchases
    mapping(address => uint256) public tokensPurchased;
    mapping(address => uint256) public ethContributed;
    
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
    
    // ============ Modifiers ============
    
    modifier onlyTreasurer() {
        if (msg.sender != treasurer) revert NotTreasurer(msg.sender);
        _;
    }
    
    modifier whenSaleActive() {
        if (!saleActive) revert SalePaused();
        _;
    }
    
    // ============ Constructor ============
    
    /**
     * @notice Initialize the sale contract
     * @param _token Address of the FRPE token contract
     * @param _treasury Address of the treasury wallet (token holder)
     * @param _tokenPriceWei Price per token in wei
     */
    constructor(
        address _token,
        address _treasury,
        uint256 _tokenPriceWei
    ) {
        token = IFractionalPEToken(_token);
        treasury = _treasury;
        treasurer = msg.sender;
        tokenPriceWei = _tokenPriceWei;
        saleActive = true;
    }
    
    // ============ Purchase Functions ============
    
    /**
     * @notice Purchase tokens with ETH
     * @dev Buyer must be whitelisted in the token contract
     */
    function buyTokens() external payable whenSaleActive {
        if (msg.value == 0) revert ZeroPayment();
        
        // Check if buyer is whitelisted
        if (!token.isWhitelisted(msg.sender)) {
            revert BuyerNotWhitelisted(msg.sender);
        }
        
        // Calculate token amount (18 decimals)
        uint256 tokenAmount = (msg.value * 1e18) / tokenPriceWei;
        
        // Check treasury has enough tokens
        uint256 treasuryBalance = token.balanceOf(treasury);
        if (treasuryBalance < tokenAmount) {
            revert InsufficientTokensAvailable(tokenAmount, treasuryBalance);
        }
        
        // Check allowance
        uint256 currentAllowance = token.allowance(treasury, address(this));
        if (currentAllowance < tokenAmount) {
            revert InsufficientAllowance(tokenAmount, currentAllowance);
        }
        
        // Transfer tokens from treasury to buyer
        bool success = token.transferFrom(treasury, msg.sender, tokenAmount);
        if (!success) revert TokenTransferFailed();
        
        // Update stats
        totalRaised += msg.value;
        totalTokensSold += tokenAmount;
        tokensPurchased[msg.sender] += tokenAmount;
        ethContributed[msg.sender] += msg.value;
        
        emit TokensPurchased(msg.sender, msg.value, tokenAmount, block.timestamp);
    }
    
    /**
     * @notice Receive ETH and automatically purchase tokens
     */
    receive() external payable {
        // Forward to buyTokens if sale is active and sender is whitelisted
        if (saleActive && token.isWhitelisted(msg.sender) && msg.value > 0) {
            uint256 tokenAmount = (msg.value * 1e18) / tokenPriceWei;
            uint256 treasuryBalance = token.balanceOf(treasury);
            uint256 currentAllowance = token.allowance(treasury, address(this));
            
            if (treasuryBalance >= tokenAmount && currentAllowance >= tokenAmount) {
                bool success = token.transferFrom(treasury, msg.sender, tokenAmount);
                if (success) {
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
    
    /**
     * @notice Calculate how many tokens for a given ETH amount
     * @param ethAmount Amount of ETH in wei
     * @return tokenAmount Amount of tokens (18 decimals)
     */
    function calculateTokenAmount(uint256 ethAmount) external view returns (uint256) {
        return (ethAmount * 1e18) / tokenPriceWei;
    }
    
    /**
     * @notice Calculate ETH needed for a given token amount
     * @param tokenAmount Amount of tokens (18 decimals)
     * @return ethAmount Amount of ETH in wei
     */
    function calculateEthAmount(uint256 tokenAmount) external view returns (uint256) {
        return (tokenAmount * tokenPriceWei) / 1e18;
    }
    
    /**
     * @notice Get available tokens for sale
     * @return Available tokens in treasury
     */
    function availableTokens() external view returns (uint256) {
        uint256 balance = token.balanceOf(treasury);
        uint256 allowance = token.allowance(treasury, address(this));
        return balance < allowance ? balance : allowance;
    }
    
    /**
     * @notice Get buyer's purchase history
     * @param buyer Address to check
     * @return tokens Amount of tokens purchased
     * @return eth Amount of ETH contributed
     */
    function getBuyerInfo(address buyer) external view returns (uint256 tokens, uint256 eth) {
        return (tokensPurchased[buyer], ethContributed[buyer]);
    }
    
    /**
     * @notice Get contract ETH balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // ============ Treasurer Functions ============
    
    /**
     * @notice Update token price
     * @param newPriceWei New price per token in wei
     */
    function setTokenPrice(uint256 newPriceWei) external onlyTreasurer {
        uint256 oldPrice = tokenPriceWei;
        tokenPriceWei = newPriceWei;
        emit PriceUpdated(oldPrice, newPriceWei);
    }
    
    /**
     * @notice Pause or resume the sale
     * @param active True to activate, false to pause
     */
    function setSaleActive(bool active) external onlyTreasurer {
        saleActive = active;
        emit SaleStatusChanged(active);
    }
    
    /**
     * @notice Withdraw ETH to treasury
     */
    function withdrawFunds() external onlyTreasurer {
        uint256 balance = address(this).balance;
        (bool success, ) = treasury.call{value: balance}("");
        if (!success) revert WithdrawalFailed();
        emit FundsWithdrawn(treasury, balance);
    }
    
    /**
     * @notice Withdraw ETH to specific address
     * @param to Recipient address
     * @param amount Amount to withdraw
     */
    function withdrawFundsTo(address to, uint256 amount) external onlyTreasurer {
        if (amount > address(this).balance) revert WithdrawalFailed();
        (bool success, ) = to.call{value: amount}("");
        if (!success) revert WithdrawalFailed();
        emit FundsWithdrawn(to, amount);
    }
    
    /**
     * @notice Transfer treasurer role
     * @param newTreasurer New treasurer address
     */
    function transferTreasurer(address newTreasurer) external onlyTreasurer {
        address oldTreasurer = treasurer;
        treasurer = newTreasurer;
        emit TreasurerChanged(oldTreasurer, newTreasurer);
    }
}

