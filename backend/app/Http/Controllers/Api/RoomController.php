<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoomAvailabilityRequest;
use App\Http\Requests\StoreRoomRequest;
use App\Http\Requests\UpdateRoomRequest;
use App\Http\Resources\RoomResource;
use App\Models\Room;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RoomController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $rooms = Room::withCount('sessions')
            ->when($request->query('search'), function ($query, $search) {
                $query->where('name', 'like', "%{$search}%");
            })
            ->orderBy('name')
            ->get();

        return RoomResource::collection($rooms);
    }

    public function show(Room $room): RoomResource
    {
        return new RoomResource($room->loadCount('sessions'));
    }

    public function store(StoreRoomRequest $request): JsonResponse
    {
        $room = Room::create($request->validated());

        return (new RoomResource($room))->response()->setStatusCode(201);
    }

    public function update(UpdateRoomRequest $request, Room $room): RoomResource
    {
        $room->update($request->validated());

        return new RoomResource($room->loadCount('sessions'));
    }

    public function destroy(Room $room): JsonResponse
    {
        if ($room->sessions()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer cette salle : elle est utilisée par des séances.',
                'errors' => [],
            ], 422);
        }

        $room->delete();

        return response()->json(['message' => 'Salle supprimée.']);
    }

    /**
     * Rooms that have no session overlapping the given day/time.
     */
    public function available(RoomAvailabilityRequest $request): AnonymousResourceCollection
    {
        $data = $request->validated();

        $rooms = Room::query()
            ->whereDoesntHave('sessions', function ($query) use ($data) {
                // Same overlap rule as ConflictDetector:
                // existing.start < new.end AND existing.end > new.start.
                $query->where('day_of_week', $data['day_of_week'])
                    ->where('start_time', '<', $data['end_time'])
                    ->where('end_time', '>', $data['start_time']);
            })
            ->orderBy('name')
            ->get();

        return RoomResource::collection($rooms);
    }
}
