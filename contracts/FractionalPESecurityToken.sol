// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title FractionalPESecurityToken
 * @author FractionalPE Platform
 * @notice ERC-20 Security Token with whitelist-based transfer restrictions
 * @dev Implements ERC-20 standard with ERC-1404 compatible compliance layer
 * 
 * Legal Context:
 * - Tokens represent fractional ownership in a Tokenized SPV
 * - Compliant with SEC Regulation A+ (Tier 2) framework
 * - All transfers restricted to KYC/AML-verified addresses only
 * 
 * Optimized for Base Network (Ethereum L2)
 */

/// @notice Thrown when transfer sender is not whitelisted
error SenderNotWhitelisted(address sender);

/// @notice Thrown when transfer receiver is not whitelisted
error ReceiverNotWhitelisted(address receiver);

/// @notice Thrown when caller is not the contract owner
error NotOwner(address caller);

/// @notice Thrown when address is already whitelisted
error AlreadyWhitelisted(address account);

/// @notice Thrown when address is not whitelisted
error NotWhitelisted(address account);

/// @notice Thrown when transfer amount exceeds balance
error InsufficientBalance(address account, uint256 required, uint256 available);

/// @notice Thrown when transfer amount exceeds allowance
error InsufficientAllowance(address spender, uint256 required, uint256 available);

/// @notice Thrown when zero address is provided
error ZeroAddress();

/// @notice Thrown when amount is zero
error ZeroAmount();

contract FractionalPESecurityToken {
    // ============ Token Metadata ============
    
    /// @notice Token name
    string public constant name = "FractionalPE Security Token";
    
    /// @notice Token symbol
    string public constant symbol = "FRPE";
    
    /// @notice Token decimals (standard 18 for ERC-20 compatibility)
    uint8 public constant decimals = 18;
    
    // ============ Token State ============
    
    /// @notice Total token supply
    uint256 public totalSupply;
    
    /// @notice Token balances
    mapping(address => uint256) public balanceOf;
    
    /// @notice Token allowances: owner => spender => amount
    mapping(address => mapping(address => uint256)) public allowance;
    
    // ============ Compliance State ============
    
    /// @notice Contract owner (platform/SPV manager)
    address public owner;
    
    /// @notice Whitelist mapping for KYC/AML-verified addresses
    mapping(address => bool) public isWhitelisted;
    
    // ============ ERC-1404 Restriction Codes ============
    
    /// @notice No restriction - transfer allowed
    uint8 private constant SUCCESS = 0;
    
    /// @notice Sender not whitelisted
    uint8 private constant SENDER_NOT_WHITELISTED = 1;
    
    /// @notice Receiver not whitelisted
    uint8 private constant RECEIVER_NOT_WHITELISTED = 2;
    
    // ============ Events ============
    
    /// @notice Emitted on token transfer
    event Transfer(address indexed from, address indexed to, uint256 value);
    
    /// @notice Emitted on approval
    event Approval(address indexed owner, address indexed spender, uint256 value);
    
    /// @notice Emitted when address is added to whitelist
    event AddressWhitelisted(address indexed account, uint256 timestamp);
    
    /// @notice Emitted when address is removed from whitelist
    event AddressRemovedFromWhitelist(address indexed account, uint256 timestamp);
    
    /// @notice Emitted when ownership is transferred
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    /// @notice Emitted when tokens are minted
    event TokensMinted(address indexed to, uint256 amount);
    
    /// @notice Emitted when tokens are burned
    event TokensBurned(address indexed from, uint256 amount);
    
    // ============ Modifiers ============
    
    /// @notice Restricts function to owner only
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner(msg.sender);
        _;
    }
    
    // ============ Constructor ============
    
    /**
     * @notice Initializes the security token
     * @param initialSupply Initial token supply to mint to owner
     * @dev Owner is automatically whitelisted
     */
    constructor(uint256 initialSupply) {
        if (initialSupply == 0) revert ZeroAmount();
        
        owner = msg.sender;
        
        // Whitelist the owner (platform treasury)
        isWhitelisted[msg.sender] = true;
        emit AddressWhitelisted(msg.sender, block.timestamp);
        
        // Mint initial supply to owner
        totalSupply = initialSupply;
        balanceOf[msg.sender] = initialSupply;
        
        emit Transfer(address(0), msg.sender, initialSupply);
        emit TokensMinted(msg.sender, initialSupply);
    }
    
    // ============ ERC-20 Functions ============
    
    /**
     * @notice Transfer tokens to a recipient
     * @param to Recipient address (must be whitelisted)
     * @param amount Amount to transfer
     * @return success True if transfer succeeded
     * @dev Both sender and recipient must be whitelisted
     */
    function transfer(address to, uint256 amount) external returns (bool success) {
        _transfer(msg.sender, to, amount);
        return true;
    }
    
    /**
     * @notice Transfer tokens on behalf of another address
     * @param from Source address (must be whitelisted)
     * @param to Destination address (must be whitelisted)
     * @param amount Amount to transfer
     * @return success True if transfer succeeded
     * @dev Requires sufficient allowance from 'from' address
     */
    function transferFrom(address from, address to, uint256 amount) external returns (bool success) {
        uint256 currentAllowance = allowance[from][msg.sender];
        
        if (currentAllowance < amount) {
            revert InsufficientAllowance(msg.sender, amount, currentAllowance);
        }
        
        // Decrease allowance (gas optimization: skip if max uint256)
        if (currentAllowance != type(uint256).max) {
            unchecked {
                allowance[from][msg.sender] = currentAllowance - amount;
            }
        }
        
        _transfer(from, to, amount);
        return true;
    }
    
    /**
     * @notice Approve spender to transfer tokens
     * @param spender Address allowed to spend tokens
     * @param amount Maximum amount spender can transfer
     * @return success True if approval succeeded
     */
    function approve(address spender, uint256 amount) external returns (bool success) {
        if (spender == address(0)) revert ZeroAddress();
        
        allowance[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }
    
    // ============ ERC-1404 Compliance Functions ============
    
    /**
     * @notice Detects if a transfer would be restricted
     * @param from Source address
     * @param to Destination address
     * @return restrictionCode 0 if allowed, non-zero restriction code otherwise
     * @dev Used by compliance tooling to check transfer validity
     */
    function detectTransferRestriction(
        address from,
        address to,
        uint256 /* amount */
    ) external view returns (uint8 restrictionCode) {
        if (!isWhitelisted[from]) return SENDER_NOT_WHITELISTED;
        if (!isWhitelisted[to]) return RECEIVER_NOT_WHITELISTED;
        return SUCCESS;
    }
    
    /**
     * @notice Returns human-readable message for restriction code
     * @param restrictionCode The restriction code to decode
     * @return message Human-readable restriction message
     */
    function messageForTransferRestriction(uint8 restrictionCode) 
        external 
        pure 
        returns (string memory message) 
    {
        if (restrictionCode == SUCCESS) {
            return "Transfer allowed";
        } else if (restrictionCode == SENDER_NOT_WHITELISTED) {
            return "Sender address is not whitelisted - KYC/AML verification required";
        } else if (restrictionCode == RECEIVER_NOT_WHITELISTED) {
            return "Receiver address is not whitelisted - KYC/AML verification required";
        }
        return "Unknown restriction code";
    }
    
    // ============ Whitelist Management ============
    
    /**
     * @notice Add address to whitelist
     * @param account Address to whitelist
     * @dev Only callable by owner (platform/SPV manager)
     */
    function addWhitelist(address account) external onlyOwner {
        if (account == address(0)) revert ZeroAddress();
        if (isWhitelisted[account]) revert AlreadyWhitelisted(account);
        
        isWhitelisted[account] = true;
        emit AddressWhitelisted(account, block.timestamp);
    }
    
    /**
     * @notice Remove address from whitelist
     * @param account Address to remove
     * @dev Only callable by owner. Cannot remove owner.
     */
    function removeWhitelist(address account) external onlyOwner {
        if (account == address(0)) revert ZeroAddress();
        if (!isWhitelisted[account]) revert NotWhitelisted(account);
        if (account == owner) revert NotOwner(account); // Owner cannot be removed
        
        isWhitelisted[account] = false;
        emit AddressRemovedFromWhitelist(account, block.timestamp);
    }
    
    /**
     * @notice Batch add addresses to whitelist
     * @param accounts Array of addresses to whitelist
     * @dev Gas-efficient for onboarding multiple investors
     */
    function addWhitelistBatch(address[] calldata accounts) external onlyOwner {
        uint256 length = accounts.length;
        for (uint256 i = 0; i < length;) {
            address account = accounts[i];
            if (account != address(0) && !isWhitelisted[account]) {
                isWhitelisted[account] = true;
                emit AddressWhitelisted(account, block.timestamp);
            }
            unchecked { ++i; }
        }
    }
    
    /**
     * @notice Batch remove addresses from whitelist
     * @param accounts Array of addresses to remove
     */
    function removeWhitelistBatch(address[] calldata accounts) external onlyOwner {
        uint256 length = accounts.length;
        for (uint256 i = 0; i < length;) {
            address account = accounts[i];
            if (account != address(0) && account != owner && isWhitelisted[account]) {
                isWhitelisted[account] = false;
                emit AddressRemovedFromWhitelist(account, block.timestamp);
            }
            unchecked { ++i; }
        }
    }
    
    // ============ Token Issuance ============
    
    /**
     * @notice Mint new tokens
     * @param to Recipient address (must be whitelisted)
     * @param amount Amount to mint
     * @dev Only callable by owner for subsequent issuance
     */
    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (!isWhitelisted[to]) revert ReceiverNotWhitelisted(to);
        
        totalSupply += amount;
        balanceOf[to] += amount;
        
        emit Transfer(address(0), to, amount);
        emit TokensMinted(to, amount);
    }
    
    /**
     * @notice Burn tokens from caller's balance
     * @param amount Amount to burn
     * @dev Used for token redemption scenarios
     */
    function burn(uint256 amount) external {
        if (amount == 0) revert ZeroAmount();
        
        uint256 accountBalance = balanceOf[msg.sender];
        if (accountBalance < amount) {
            revert InsufficientBalance(msg.sender, amount, accountBalance);
        }
        
        unchecked {
            balanceOf[msg.sender] = accountBalance - amount;
            totalSupply -= amount;
        }
        
        emit Transfer(msg.sender, address(0), amount);
        emit TokensBurned(msg.sender, amount);
    }
    
    // ============ Ownership Management ============
    
    /**
     * @notice Transfer contract ownership
     * @param newOwner New owner address
     * @dev New owner is automatically whitelisted
     */
    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        
        // Whitelist new owner if not already
        if (!isWhitelisted[newOwner]) {
            isWhitelisted[newOwner] = true;
            emit AddressWhitelisted(newOwner, block.timestamp);
        }
        
        address previousOwner = owner;
        owner = newOwner;
        
        emit OwnershipTransferred(previousOwner, newOwner);
    }
    
    // ============ Internal Functions ============
    
    /**
     * @notice Internal transfer function with compliance checks
     * @param from Source address
     * @param to Destination address
     * @param amount Amount to transfer
     */
    function _transfer(address from, address to, uint256 amount) internal {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        
        // Compliance check: Both addresses must be whitelisted
        if (!isWhitelisted[from]) revert SenderNotWhitelisted(from);
        if (!isWhitelisted[to]) revert ReceiverNotWhitelisted(to);
        
        uint256 fromBalance = balanceOf[from];
        if (fromBalance < amount) {
            revert InsufficientBalance(from, amount, fromBalance);
        }
        
        unchecked {
            balanceOf[from] = fromBalance - amount;
            balanceOf[to] += amount;
        }
        
        emit Transfer(from, to, amount);
    }
}

