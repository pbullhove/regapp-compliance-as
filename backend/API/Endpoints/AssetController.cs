using API.Application.Entities;
using API.Database;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace API.Endpoints;

[ApiController]
[Route("api/assets")]
public class AssetController(ILogger<AssetController> logger, DataContext db) : ControllerBase
{
    [HttpGet(Name = "GetAssets")]
    public async Task<ActionResult<IEnumerable<Asset>>> GetAssets()
    {
        logger.LogInformation("Get assets");
        var assets = await db.Assets.ToListAsync();
        return Ok(assets);
    }

    [HttpGet("{id:guid}", Name = "GetAsset")]
    public async Task<ActionResult<Asset>> GetAsset(Guid id)
    {
        logger.LogInformation("Get asset with id: {Id}", id);
        var asset = await db.Assets.FindAsync(id);
        if (asset == null)
            return NotFound();
        return Ok(asset);
    }

    [HttpPost(Name = "CreateAsset")]
    public async Task<ActionResult<Asset>> CreateAsset([FromBody] Asset asset)
    {
        logger.LogInformation("Create asset with name: {Name}", asset.Name);
        asset.Id = Guid.NewGuid();
        asset.DateCreated = DateTime.UtcNow;
        db.Assets.Add(asset);
        await db.SaveChangesAsync();
        return CreatedAtRoute("GetAsset", new { id = asset.Id }, asset);
    }

    [HttpPut("{id:guid}", Name = "UpdateAsset")]
    public async Task<ActionResult<Asset>> UpdateAsset(Guid id, [FromBody] Asset updatedAsset)
    {
        logger.LogInformation("Update asset with id: {Id}", id);
        var existingAsset = await db.Assets.FindAsync(id);
        if (existingAsset == null)
            return NotFound();

        existingAsset.Name = updatedAsset.Name;
        existingAsset.Description = updatedAsset.Description;
        existingAsset.DateModified = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return Ok(existingAsset);
    }

    [HttpDelete("{id:guid}", Name = "DeleteAsset")]
    public async Task<ActionResult> DeleteAsset(Guid id)
    {
        logger.LogInformation("Delete asset with id: {Id}", id);
        var asset = await db.Assets.FindAsync(id);
        if (asset == null)
            return NotFound();
        db.Assets.Remove(asset);
        await db.SaveChangesAsync();
        return NoContent();
    }

    // AssetOwnership endpoints

    [HttpGet("ownerships", Name = "GetAssetOwnerships")]
    public async Task<ActionResult<IEnumerable<AssetOwnership>>> GetAssetOwnerships()
    {
        logger.LogInformation("Get asset ownerships");
        var ownerships = await db.AssetOwnerships
            .Include(ao => ao.User)
            .Include(ao => ao.Asset)
            .ToListAsync();
        return Ok(ownerships);
    }

    [HttpGet("ownerships/{id:guid}", Name = "GetAssetOwnership")]
    public async Task<ActionResult<AssetOwnership>> GetAssetOwnership(Guid id)
    {
        logger.LogInformation("Get asset ownership with id: {Id}", id);
        var ownership = await db.AssetOwnerships
            .Include(ao => ao.User)
            .Include(ao => ao.Asset)
            .FirstOrDefaultAsync(ao => ao.Id == id);
        if (ownership == null)
            return NotFound();
        return Ok(ownership);
    }

    [HttpGet("ownerships/user/{userId:guid}", Name = "GetAssetOwnershipsByUser")]
    public async Task<ActionResult<IEnumerable<AssetOwnership>>> GetAssetOwnershipsByUser(Guid userId)
    {
        logger.LogInformation("Get asset ownerships for user: {UserId}", userId);
        var ownerships = await db.AssetOwnerships
            .Include(ao => ao.Asset)
            .Where(ao => ao.UserId == userId)
            .ToListAsync();
        return Ok(ownerships);
    }

    [HttpGet("ownerships/asset/{assetId:guid}", Name = "GetAssetOwnershipsByAsset")]
    public async Task<ActionResult<IEnumerable<AssetOwnership>>> GetAssetOwnershipsByAsset(Guid assetId)
    {
        logger.LogInformation("Get asset ownerships for asset: {AssetId}", assetId);
        var ownerships = await db.AssetOwnerships
            .Include(ao => ao.User)
            .Where(ao => ao.AssetId == assetId)
            .ToListAsync();
        return Ok(ownerships);
    }

    [HttpPost("ownerships", Name = "CreateAssetOwnership")]
    public async Task<ActionResult<AssetOwnership>> CreateAssetOwnership([FromBody] AssetOwnership ownership)
    {
        logger.LogInformation("Create asset ownership for user {UserId} and asset {AssetId}",
            ownership.UserId, ownership.AssetId);

        // Verify user exists
        var user = await db.Users.FindAsync(ownership.UserId);
        if (user == null)
            return BadRequest("User not found");

        // Verify asset exists
        var asset = await db.Assets.FindAsync(ownership.AssetId);
        if (asset == null)
            return BadRequest("Asset not found");

        ownership.Id = Guid.NewGuid();
        ownership.DateCreated = DateTime.UtcNow;
        db.AssetOwnerships.Add(ownership);
        await db.SaveChangesAsync();
        return CreatedAtRoute("GetAssetOwnership", new { id = ownership.Id }, ownership);
    }

    [HttpDelete("ownerships/{id:guid}", Name = "DeleteAssetOwnership")]
    public async Task<ActionResult> DeleteAssetOwnership(Guid id)
    {
        logger.LogInformation("Delete asset ownership with id: {Id}", id);
        var ownership = await db.AssetOwnerships.FindAsync(id);
        if (ownership == null)
            return NotFound();
        db.AssetOwnerships.Remove(ownership);
        await db.SaveChangesAsync();
        return NoContent();
    }
}
