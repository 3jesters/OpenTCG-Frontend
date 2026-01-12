# Cancel Match API Specification

## Overview
This endpoint allows a player to cancel a match that is in the `WAITING_FOR_PLAYERS` state. Only matches that haven't started can be cancelled. After cancellation, the match is deleted from the system.

## Endpoint

```
DELETE /api/v1/matches/:matchId/cancel
```

## Request

### URL Parameters
- `matchId` (string, required): The unique identifier of the match to cancel

### Query Parameters
- `playerId` (string, required): The ID of the player requesting the cancellation

### Example Request
```bash
DELETE /api/v1/matches/1b24af43-3a85-403e-958a-20c5e4d147f1/cancel?playerId=test-player-1
```

### Headers
```
Content-Type: application/json
Accept: application/json
```

## Response

### Success Response (200 OK)
The match has been successfully cancelled and deleted.

**Response Body:** Empty (no content)

**Example:**
```
HTTP/1.1 200 OK
Content-Length: 0
```

### Error Responses

#### 400 Bad Request - Match Not in Valid State
The match cannot be cancelled because it's not in `WAITING_FOR_PLAYERS` state.

**Response Body:**
```json
{
  "statusCode": 400,
  "error": "BadRequest",
  "message": "Match can only be cancelled when in WAITING_FOR_PLAYERS state"
}
```

#### 403 Forbidden - Player Not Authorized
The requesting player is not a participant in the match.

**Response Body:**
```json
{
  "statusCode": 403,
  "error": "Forbidden",
  "message": "Only match participants can cancel a match"
}
```

#### 404 Not Found - Match Not Found
The match with the given ID does not exist.

**Response Body:**
```json
{
  "statusCode": 404,
  "error": "NotFound",
  "message": "Match not found"
}
```

#### 500 Internal Server Error
An unexpected error occurred while cancelling the match.

**Response Body:**
```json
{
  "statusCode": 500,
  "error": "InternalServerError",
  "message": "An error occurred while cancelling the match"
}
```

## Business Rules

1. **State Validation**: 
   - Only matches in `WAITING_FOR_PLAYERS` state can be cancelled
   - Matches in any other state (e.g., `DECK_VALIDATION`, `MATCH_APPROVAL`, `PLAYER_TURN`, etc.) cannot be cancelled

2. **Authorization**:
   - Only players who are participants in the match (player1Id or player2Id) can cancel it
   - The `playerId` query parameter must match either `player1Id` or `player2Id` of the match

3. **Deletion**:
   - Upon successful cancellation, the match should be permanently deleted from the database
   - All associated data (match state, actions, etc.) should also be removed

4. **Idempotency**:
   - If a match is already deleted/cancelled, the endpoint should return 404 (Not Found) rather than an error

## Implementation Notes

### Server-Side Implementation Checklist

- [ ] Validate `matchId` parameter exists
- [ ] Validate `playerId` query parameter is provided
- [ ] Fetch match from database by `matchId`
- [ ] Check if match exists (return 404 if not found)
- [ ] Validate match state is `WAITING_FOR_PLAYERS` (return 400 if not)
- [ ] Validate `playerId` matches `player1Id` or `player2Id` (return 403 if not)
- [ ] Delete match from database (and all associated records)
- [ ] Return 200 OK with empty body

### Database Operations

1. **Delete Match Record**: Remove the match from the matches table
2. **Cascade Deletion**: Delete all related records:
   - Match actions/history
   - Match state snapshots
   - Any other match-related data

### Security Considerations

- Validate player authorization before allowing cancellation
- Ensure only participants can cancel matches
- Prevent cancellation of matches that have already started
- Log cancellation events for audit purposes

## Example Implementation Flow

```
1. Receive DELETE request: /api/v1/matches/{matchId}/cancel?playerId={playerId}
2. Validate matchId format
3. Validate playerId is provided
4. Query database for match by matchId
5. If match not found → return 404
6. If match.state !== WAITING_FOR_PLAYERS → return 400
7. If playerId !== match.player1Id && playerId !== match.player2Id → return 403
8. Delete match and all related records
9. Return 200 OK
```

## Frontend Integration

The frontend will:
- Show a "Cancel" button only when:
  - Match state is `WAITING_FOR_PLAYERS`
  - Current user is a participant in the match
- Display a confirmation dialog before cancelling
- Call the DELETE endpoint with `playerId` as query parameter
- Invalidate match queries after successful cancellation
- Show error message if cancellation fails

## Testing Scenarios

### Happy Path
1. Create a match in `WAITING_FOR_PLAYERS` state
2. Call cancel endpoint with valid `playerId`
3. Verify match is deleted
4. Verify 200 OK response

### Error Cases
1. **Invalid State**: Try to cancel match in `PLAYER_TURN` state → 400
2. **Unauthorized**: Try to cancel with non-participant `playerId` → 403
3. **Not Found**: Try to cancel non-existent match → 404
4. **Missing Parameter**: Call without `playerId` → 400

## Related Endpoints

- `GET /api/v1/matches` - List matches (cancelled matches won't appear)
- `GET /api/v1/matches/:matchId` - Get match details (will return 404 after cancellation)
- `POST /api/v1/matches/:matchId/join` - Join match (cannot join cancelled match)

