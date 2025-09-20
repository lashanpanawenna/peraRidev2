import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import 'package:geolocator/geolocator.dart';
import 'package:permission_handler/permission_handler.dart';
import 'dart:math' as math;

class MapPage extends StatefulWidget {
  const MapPage({Key? key}) : super(key: key);

  @override
  State<MapPage> createState() => _MapPageState();
}

class _MapPageState extends State<MapPage> {
  late GoogleMapController mapController;
  Set<Marker> markers = {};
  Set<Polyline> polylines = {};
  LatLng? currentLocation;
  bool isNavigating = false;

  // Example bike stations - replace with your actual data
  final List<Map<String, dynamic>> bikeStations = [
    {
      'id': '1',
      'name': 'Station 1',
      'position': const LatLng(7.254820, 80.592813),
      'bikes': 5,
    },
    {
      'id': '2',
      'name': 'Station 2',
      'position': const LatLng(7.252479, 80.591726),
      'bikes': 3,
    },
  ];

  @override
  void initState() {
    super.initState();
    _requestPermissions();
    _getCurrentLocation();
  }

  Future<void> _requestPermissions() async {
    await Permission.location.request();
  }

  Future<void> _getCurrentLocation() async {
    final permission = await Geolocator.requestPermission();
    if (!mounted) return; // Add this check

    if (permission == LocationPermission.denied) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Location permission is required')),
      );
      return;
    }

    try {
      final position = await Geolocator.getCurrentPosition(
          desiredAccuracy: LocationAccuracy.high);

      if (!mounted) return; // Add this check
      setState(() {
        currentLocation = LatLng(position.latitude, position.longitude);
        _addCurrentLocationMarker();
      });

      _addBikeStationMarkers();
      _animateToCurrentLocation();
    } catch (e) {
      if (!mounted) return; // Add this check
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error getting location: $e')),
      );
    }
  }

  void _addCurrentLocationMarker() {
    if (currentLocation == null) return;

    markers.add(
      Marker(
        markerId: const MarkerId('current_location'),
        position: currentLocation!,
        infoWindow: const InfoWindow(title: 'Your Location'),
        icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueAzure),
      ),
    );
  }

  void _addBikeStationMarkers() {
    for (var station in bikeStations) {
      markers.add(
        Marker(
          markerId: MarkerId(station['id']),
          position: station['position'],
          infoWindow: InfoWindow(
            title: station['name'],
            snippet: '${station['bikes']} bikes available',
          ),
          icon:
              BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
          onTap: () => _startNavigation(station['position']),
        ),
      );
    }
  }

  void _startNavigation(LatLng destination) {
    if (currentLocation == null) return;

    setState(() {
      isNavigating = true;
      polylines.add(
        Polyline(
          polylineId: PolylineId(destination.toString()),
          points: [currentLocation!, destination],
          color: Colors.blue,
          width: 5,
        ),
      );
    });

    mapController.animateCamera(
      CameraUpdate.newLatLngBounds(
        LatLngBounds(
          southwest: LatLng(
            math.min(currentLocation!.latitude, destination.latitude),
            math.min(currentLocation!.longitude, destination.longitude),
          ),
          northeast: LatLng(
            math.max(currentLocation!.latitude, destination.latitude),
            math.max(currentLocation!.longitude, destination.longitude),
          ),
        ),
        100,
      ),
    );
  }

  void _stopNavigation() {
    setState(() {
      isNavigating = false;
      polylines.clear();
    });
    _animateToCurrentLocation();
  }

  void _animateToCurrentLocation() {
    if (currentLocation == null) return;

    mapController.animateCamera(
      CameraUpdate.newCameraPosition(
        CameraPosition(
          target: currentLocation!,
          zoom: 15,
        ),
      ),
    );
  }

  void _onMapCreated(GoogleMapController controller) {
    mapController = controller;
    if (currentLocation != null) {
      _animateToCurrentLocation();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Find Stations'),
        backgroundColor: Colors.orangeAccent,
        actions: [
          if (isNavigating)
            IconButton(
              icon: const Icon(Icons.close),
              onPressed: _stopNavigation,
            ),
        ],
      ),
      body: currentLocation == null
          ? const Center(child: CircularProgressIndicator())
          : GoogleMap(
              onMapCreated: _onMapCreated,
              initialCameraPosition: CameraPosition(
                target: currentLocation!,
                zoom: 15,
              ),
              markers: markers,
              polylines: polylines,
              myLocationEnabled: true,
              myLocationButtonEnabled: true,
              mapType: MapType.normal,
              zoomControlsEnabled: true,
              zoomGesturesEnabled: true,
              compassEnabled: true,
            ),
      floatingActionButton: Column(
        mainAxisAlignment: MainAxisAlignment.end,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          FloatingActionButton(
            onPressed: _getCurrentLocation,
            child: const Icon(Icons.my_location),
            backgroundColor: Colors.orangeAccent,
          ),
          const SizedBox(height: 16),
          FloatingActionButton(
            onPressed: () {
              mapController.animateCamera(
                CameraUpdate.zoomIn(),
              );
            },
            child: const Icon(Icons.add),
            backgroundColor: Colors.purple,
          ),
          const SizedBox(height: 16),
          FloatingActionButton(
            onPressed: () {
              mapController.animateCamera(
                CameraUpdate.zoomOut(),
              );
            },
            child: const Icon(Icons.remove),
            backgroundColor: Colors.purple,
          ),
        ],
      ),
    );
  }
}
