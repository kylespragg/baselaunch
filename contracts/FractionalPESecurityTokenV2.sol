// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FractionalPESecurityTokenV2
 * @notice Enhanced security token with reserve pool and redemption
 * @dev Implements ERC-20 with compliance layer + token economics
 * 
 * Hierarchy:
 * - Treasurer: Mint, burn, whitelist, manage reserve
 * - Investors: Buy, hold, redeem tokens
 * 
 * Token Flow:
 * Mint → Treasury → Sale → Investors → Redeem → Reserve/Burn
 */

/// Custom errors
error SenderNotWhitelisted(address sender);
error ReceiverNotWhitelisted(address receiver);
error NotTreasurer(address caller);
error AlreadyWhitelisted(address account);
error NotWhitelisted(address account);
error InsufficientBalance(address account, uint256 required, uint256 available);
error InsufficientAllowance(address spender, uint256 required, uint256 available);
error ZeroAddress();
error ZeroAmount();
error RedemptionsPaused();
error InsufficientRedemptionPool();

contract FractionalPESecurityTokenV2 {
    // ============ Token Metadata ============
    
    string public constant name = "FractionalPE Security Token";
    string public constant symbol = "FRPE";
    uint8 public constant decimals = 18;
    
    // ============ Token State ============
    
    uint256 public totalSupply;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;
    
    // ============ Roles & Compliance ============
    
    address public treasurer;
    address public reservePool;
    mapping(address => bool) public isWhitelisted;
    
    // ============ Redemption State ============
    
    bool public redemptionsEnabled;
    uint256 public redemptionPriceWei; // ETH per token for buyback
    uint256 public totalRedeemed;
    uint256 public totalBurned;
    
    // ============ Statistics ============
    
    uint256 public totalMinted;
    uint256 public totalDistributed;
    
    // ============ ERC-1404 Codes ============
    
    uint8 private constant SUCCESS = 0;
    uint8 private constant SENDER_NOT_WHITELISTED = 1;
    uint8 private constant RECEIVER_NOT_WHITELISTED = 2;
    
    // ============ Events ============
    
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
    event AddressWhitelisted(address indexed account, uint256 timestamp);
    event AddressRemovedFromWhitelist(address indexed account, uint256 timestamp);
    event TreasurerChanged(address indexed oldTreasurer, address indexed newTreasurer);
    event TokensMinted(address indexed to, uint256 amount);
    event TokensBurned(address indexed from, uint256 amount);
    event TokensRedeemed(address indexed investor, uint256 tokenAmount, uint256 ethAmount);
    event TokensMovedToReserve(address indexed from, uint256 amount);
    event RedemptionSettingsUpdated(bool enabled, uint256 priceWei);
    event ReservePoolUpdated(address indexed oldPool, address indexed newPool);
    
    // ============ Modifiers ============
    
    modifier onlyTreasurer() {
        if (msg.sender != treasurer) revert NotTreasurer(msg.sender);
        _;
    }
    
    // ============ Constructor ============
    
    constructor(uint256 initialSupply, address _reservePool) {
        if (initialSupply == 0) revert ZeroAmount();
        if (_reservePool == address(0)) revert ZeroAddress();
        
        treasurer = msg.sender;
        reservePool = _reservePool;
        
        // Whitelist treasurer and reserve
        isWhitelisted[msg.sender] = true;
        isWhitelisted[_reservePool] = true;
        emit AddressWhitelisted(msg.sender, block.timestamp);
        emit AddressWhitelisted(_reservePool, block.timestamp);
        
        // Mint initial supply to treasurer
        totalSupply = initialSupply;
        totalMinted = initialSupply;
        balanceOf[msg.sender] = initialSupply;
        
        emit Transfer(address(0), msg.sender, initialSupply);
        emit TokensMinted(msg.sender, initialSupply);
    }
    
    // ============ ERC-20 Functions ============
    
    function transfer(address to, uint256 amount) external returns (bool) {
        _transfer(msg.sender, to, amount);
        return true;
    }
    
    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        uint256 currentAllowance = allowance[from][msg.sender];
        if (currentAllowance < amount) {
            revert InsufficientAllowance(msg.sender, amount, currentAllowance);
        }
        if (currentAllowance != type(uint256).max) {
            unchecked { allowance[from][msg.sender] = currentAllowance - amount; }
        }
        _transfer(from, to, amount);
        return true;
    }
    
    function approve(address spender, uint256 amount) external returns (bool) {
        if (spender == address(0)) revert ZeroAddress();
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    // ============ ERC-1404 Compliance ============
    
    function detectTransferRestriction(address from, address to, uint256) 
        external view returns (uint8) 
    {
        if (!isWhitelisted[from]) return SENDER_NOT_WHITELISTED;
        if (!isWhitelisted[to]) return RECEIVER_NOT_WHITELISTED;
        return SUCCESS;
    }
    
    function messageForTransferRestriction(uint8 code) 
        external pure returns (string memory) 
    {
        if (code == SUCCESS) return "Transfer allowed";
        if (code == SENDER_NOT_WHITELISTED) return "Sender not whitelisted";
        if (code == RECEIVER_NOT_WHITELISTED) return "Receiver not whitelisted";
        return "Unknown";
    }
    
    // ============ Whitelist Management ============
    
    function addWhitelist(address account) external onlyTreasurer {
        if (account == address(0)) revert ZeroAddress();
        if (isWhitelisted[account]) revert AlreadyWhitelisted(account);
        isWhitelisted[account] = true;
        emit AddressWhitelisted(account, block.timestamp);
    }
    
    function removeWhitelist(address account) external onlyTreasurer {
        if (account == address(0)) revert ZeroAddress();
        if (!isWhitelisted[account]) revert NotWhitelisted(account);
        if (account == treasurer || account == reservePool) revert NotTreasurer(account);
        isWhitelisted[account] = false;
        emit AddressRemovedFromWhitelist(account, block.timestamp);
    }
    
    function addWhitelistBatch(address[] calldata accounts) external onlyTreasurer {
        for (uint256 i = 0; i < accounts.length;) {
            if (accounts[i] != address(0) && !isWhitelisted[accounts[i]]) {
                isWhitelisted[accounts[i]] = true;
                emit AddressWhitelisted(accounts[i], block.timestamp);
            }
            unchecked { ++i; }
        }
    }
    
    // ============ Minting (Treasurer Only) ============
    
    function mint(address to, uint256 amount) external onlyTreasurer {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (!isWhitelisted[to]) revert ReceiverNotWhitelisted(to);
        
        totalSupply += amount;
        totalMinted += amount;
        balanceOf[to] += amount;
        
        emit Transfer(address(0), to, amount);
        emit TokensMinted(to, amount);
    }
    
    // ============ Burning ============
    
    function burn(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        uint256 bal = balanceOf[msg.sender];
        if (bal < amount) revert InsufficientBalance(msg.sender, amount, bal);
        
        unchecked {
            balanceOf[msg.sender] = bal - amount;
            totalSupply -= amount;
        }
        totalBurned += amount;
        
        emit Transfer(msg.sender, address(0), amount);
        emit TokensBurned(msg.sender, amount);
    }
    
    // ============ Redemption System ============
    
    /**
     * @notice Enable/disable redemptions and set price
     * @param enabled Whether redemptions are open
     * @param priceWei ETH price per token (in wei)
     */
    function setRedemptionSettings(bool enabled, uint256 priceWei) external onlyTreasurer {
        redemptionsEnabled = enabled;
        redemptionPriceWei = priceWei;
        emit RedemptionSettingsUpdated(enabled, priceWei);
    }
    
    /**
     * @notice Investor redeems tokens for ETH
     * @param tokenAmount Amount of tokens to redeem
     * @dev Tokens go to reserve pool, ETH sent to investor
     */
    function redeem(uint256 tokenAmount) external {
        if (!redemptionsEnabled) revert RedemptionsPaused();
        if (tokenAmount == 0) revert ZeroAmount();
        if (!isWhitelisted[msg.sender]) revert SenderNotWhitelisted(msg.sender);
        
        uint256 bal = balanceOf[msg.sender];
        if (bal < tokenAmount) revert InsufficientBalance(msg.sender, tokenAmount, bal);
        
        // Calculate ETH to send
        uint256 ethAmount = (tokenAmount * redemptionPriceWei) / 1e18;
        if (address(this).balance < ethAmount) revert InsufficientRedemptionPool();
        
        // Transfer tokens to reserve
        unchecked {
            balanceOf[msg.sender] = bal - tokenAmount;
            balanceOf[reservePool] += tokenAmount;
        }
        totalRedeemed += tokenAmount;
        
        // Send ETH to investor
        (bool success, ) = msg.sender.call{value: ethAmount}("");
        require(success, "ETH transfer failed");
        
        emit Transfer(msg.sender, reservePool, tokenAmount);
        emit TokensRedeemed(msg.sender, tokenAmount, ethAmount);
    }
    
    /**
     * @notice Move tokens to reserve (treasurer only)
     */
    function moveToReserve(uint256 amount) external onlyTreasurer {
        if (amount == 0) revert ZeroAmount();
        uint256 bal = balanceOf[msg.sender];
        if (bal < amount) revert InsufficientBalance(msg.sender, amount, bal);
        
        unchecked {
            balanceOf[msg.sender] = bal - amount;
            balanceOf[reservePool] += amount;
        }
        
        emit Transfer(msg.sender, reservePool, amount);
        emit TokensMovedToReserve(msg.sender, amount);
    }
    
    /**
     * @notice Move tokens from reserve back to treasurer
     */
    function withdrawFromReserve(uint256 amount) external onlyTreasurer {
        if (amount == 0) revert ZeroAmount();
        uint256 bal = balanceOf[reservePool];
        if (bal < amount) revert InsufficientBalance(reservePool, amount, bal);
        
        unchecked {
            balanceOf[reservePool] = bal - amount;
            balanceOf[treasurer] += amount;
        }
        
        emit Transfer(reservePool, treasurer, amount);
    }
    
    // ============ Fund Redemption Pool ============
    
    /**
     * @notice Fund the contract with ETH for redemptions
     */
    function fundRedemptionPool() external payable onlyTreasurer {}
    
    /**
     * @notice Withdraw ETH from redemption pool
     */
    function withdrawRedemptionPool(uint256 amount) external onlyTreasurer {
        (bool success, ) = treasurer.call{value: amount}("");
        require(success, "ETH transfer failed");
    }
    
    /**
     * @notice Get redemption pool balance
     */
    function redemptionPoolBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    // ============ Admin Functions ============
    
    function setReservePool(address newPool) external onlyTreasurer {
        if (newPool == address(0)) revert ZeroAddress();
        
        // Transfer reserve balance to new pool
        uint256 reserveBal = balanceOf[reservePool];
        if (reserveBal > 0) {
            balanceOf[reservePool] = 0;
            balanceOf[newPool] = reserveBal;
            emit Transfer(reservePool, newPool, reserveBal);
        }
        
        // Update whitelist
        isWhitelisted[reservePool] = false;
        isWhitelisted[newPool] = true;
        
        address oldPool = reservePool;
        reservePool = newPool;
        emit ReservePoolUpdated(oldPool, newPool);
    }
    
    function transferTreasurer(address newTreasurer) external onlyTreasurer {
        if (newTreasurer == address(0)) revert ZeroAddress();
        if (!isWhitelisted[newTreasurer]) {
            isWhitelisted[newTreasurer] = true;
            emit AddressWhitelisted(newTreasurer, block.timestamp);
        }
        address oldTreasurer = treasurer;
        treasurer = newTreasurer;
        emit TreasurerChanged(oldTreasurer, newTreasurer);
    }
    
    // ============ View Functions ============
    
    function getTokenStats() external view returns (
        uint256 _totalSupply,
        uint256 _totalMinted,
        uint256 _totalBurned,
        uint256 _totalRedeemed,
        uint256 _treasuryBalance,
        uint256 _reserveBalance,
        uint256 _circulatingSupply
    ) {
        _totalSupply = totalSupply;
        _totalMinted = totalMinted;
        _totalBurned = totalBurned;
        _totalRedeemed = totalRedeemed;
        _treasuryBalance = balanceOf[treasurer];
        _reserveBalance = balanceOf[reservePool];
        _circulatingSupply = totalSupply - _treasuryBalance - _reserveBalance;
    }
    
    // ============ Internal Functions ============
    
    function _transfer(address from, address to, uint256 amount) internal {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (!isWhitelisted[from]) revert SenderNotWhitelisted(from);
        if (!isWhitelisted[to]) revert ReceiverNotWhitelisted(to);
        
        uint256 fromBalance = balanceOf[from];
        if (fromBalance < amount) revert InsufficientBalance(from, amount, fromBalance);
        
        unchecked {
            balanceOf[from] = fromBalance - amount;
            balanceOf[to] += amount;
        }
        
        // Track distribution (tokens leaving treasury to non-reserve addresses)
        if (from == treasurer && to != reservePool) {
            totalDistributed += amount;
        }
        
        emit Transfer(from, to, amount);
    }
    
    receive() external payable {}
}

