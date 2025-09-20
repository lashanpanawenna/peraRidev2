import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import 'package:flutter/services.dart';
import 'package:flutter/foundation.dart'; // for kIsWeb
import 'package:shared_preferences/shared_preferences.dart';
import 'dart:io';
import 'dart:convert'; // for base64 encoding

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  // Profile image
  File? _profileImageFile;
  Uint8List? _profileImageBytes;
  final ImagePicker picker = ImagePicker();

  // User data
  String name = "";
  String email = "";
  String mobile = "";
  String faculty = "";

  // Controllers
  final TextEditingController nameController = TextEditingController();
  final TextEditingController emailController = TextEditingController();
  final TextEditingController mobileController = TextEditingController();
  final FocusNode mobileFocusNode = FocusNode();
  String? mobileError;

  String? selectedFaculty;

  final List<String> faculties = [
    "Faculty of Agriculture",
    "Faculty of Allied Health Sciences",
    "Faculty of Arts",
    "Faculty of Dental Sciences",
    "Faculty of Engineering",
    "Faculty of Management",
    "Faculty of Medicine",
    "Faculty of Science",
    "Faculty of Vet & Animal Science",
  ];

  @override
  void initState() {
    super.initState();
    _loadProfileData(); // Load saved profile on startup

    // Ensure mobile number always starts with +94
    mobileFocusNode.addListener(() {
      if (mobileFocusNode.hasFocus &&
          !mobileController.text.startsWith("+94")) {
        setState(() {
          mobileController.text = "+94";
          mobileController.selection = TextSelection.fromPosition(
            TextPosition(offset: mobileController.text.length),
          );
        });
      }
    });
  }

  /// Load saved data from SharedPreferences
  Future<void> _loadProfileData() async {
    final prefs = await SharedPreferences.getInstance();
    setState(() {
      name = prefs.getString("name") ?? "";
      email = prefs.getString("email") ?? "";
      mobile = prefs.getString("mobile") ?? "";
      faculty = prefs.getString("faculty") ?? "";
      selectedFaculty = faculty.isNotEmpty ? faculty : null;

      nameController.text = name;
      emailController.text = email;
      mobileController.text = mobile;

      final imageBase64 = prefs.getString("profileImage");
      if (imageBase64 != null) {
        _profileImageBytes = base64Decode(imageBase64);
      }
    });
  }

  /// Show bottom sheet for picking image source (Gallery or Camera)
  Future<void> _showImagePickerOptions() async {
    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) {
        return SafeArea(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ListTile(
                leading:
                    const Icon(Icons.photo_library, color: Colors.deepPurple),
                title: const Text('Pick from Gallery'),
                onTap: () async {
                  Navigator.of(context).pop();
                  await _pickImage(ImageSource.gallery);
                },
              ),
              ListTile(
                leading: const Icon(Icons.camera_alt, color: Colors.deepPurple),
                title: const Text('Take a Photo'),
                onTap: () async {
                  Navigator.of(context).pop();
                  await _pickImage(ImageSource.camera);
                },
              ),
            ],
          ),
        );
      },
    );
  }

  /// Pick image from gallery/camera
  Future<void> _pickImage(ImageSource source) async {
    try {
      final picked = await picker.pickImage(
          source: source, maxWidth: 600, imageQuality: 85);
      if (picked != null) {
        if (kIsWeb) {
          final bytes = await picked.readAsBytes();
          setState(() => _profileImageBytes = bytes);
        } else {
          setState(() => _profileImageFile = File(picked.path));
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text("Failed to pick image: $e")),
      );
    }
  }

  /// Reusable method for editable text fields
  Widget _buildEditableField({
    required String label,
    required TextEditingController controller,
    String? placeholder,
  }) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0, horizontal: 16),
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: controller,
              decoration: InputDecoration(
                labelText: label,
                hintText: placeholder,
              ),
            ),
          ),
          const SizedBox(width: 8),
          IconButton(
            icon: const Icon(Icons.edit, color: Colors.deepPurple),
            onPressed: () {
              FocusScope.of(context).requestFocus(FocusNode());
            },
          )
        ],
      ),
    );
  }

  /// Save profile to SharedPreferences
  Future<void> _saveProfile() async {
    if (!RegExp(r'^\+94\d{9}$').hasMatch(mobileController.text)) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text("Mobile number must be +94 followed by 9 digits")),
      );
      return;
    }

    setState(() {
      name = nameController.text;
      email = emailController.text;
      mobile = mobileController.text;
      faculty = selectedFaculty ?? "";
    });

    final prefs = await SharedPreferences.getInstance();
    await prefs.setString("name", name);
    await prefs.setString("email", email);
    await prefs.setString("mobile", mobile);
    await prefs.setString("faculty", faculty);

    // Save profile image
    if (_profileImageBytes != null) {
      await prefs.setString("profileImage", base64Encode(_profileImageBytes!));
    } else if (_profileImageFile != null) {
      final bytes = await _profileImageFile!.readAsBytes();
      await prefs.setString("profileImage", base64Encode(bytes));
    }

    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text("Profile saved locally")),
    );
  }

  @override
  Widget build(BuildContext context) {

    return Scaffold(
      appBar: AppBar(
        title: const Text("My Profile"),
        backgroundColor: Colors.deepPurple,
        foregroundColor: Colors.white,
      ),
      body: SingleChildScrollView(
        child: Column(
          children: [
            const SizedBox(height: 20),

            // Profile picture
            Stack(
              alignment: Alignment.center,
              children: [
                CircleAvatar(
                  radius: 60,
                  backgroundColor: Colors.orange,
                  backgroundImage: _profileImageBytes != null
                      ? MemoryImage(_profileImageBytes!)
                      : (_profileImageFile != null
                          ? FileImage(_profileImageFile!)
                          : null),
                  child: _profileImageBytes == null && _profileImageFile == null
                      ? const Icon(Icons.person, size: 80, color: Colors.white)
                      : null,
                ),
                Positioned(
                  bottom: 0,
                  right: 0,
                  child: InkWell(
                    onTap: _showImagePickerOptions,
                    child: const CircleAvatar(
                      radius: 18,
                      backgroundColor: Colors.white,
                      child: Icon(Icons.edit, color: Colors.deepPurple),
                    ),
                  ),
                ),
              ],
            ),

            const SizedBox(height: 20),

            // Name & Email fields
            _buildEditableField(
              label: "Name",
              controller: nameController,
              placeholder: "A.B.C Perera",
            ),
            _buildEditableField(
              label: "Email",
              controller: emailController,
              placeholder: "ABC@gmail.com",
            ),

            // Mobile
            Padding(
              padding:
                  const EdgeInsets.symmetric(vertical: 8.0, horizontal: 16),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        TextField(
                          controller: mobileController,
                          focusNode: mobileFocusNode,
                          keyboardType: TextInputType.phone,
                          onChanged: (value) {
                            if (value.startsWith("+94") && value.length > 12) {
                              setState(() {
                                mobileError =
                                    "You cannot exceed 9 digits after +94";
                              });
                            } else {
                              setState(() {
                                mobileError = null;
                              });
                            }
                          },
                          inputFormatters: [
                            FilteringTextInputFormatter.allow(
                              RegExp(r'^\+94\d{0,9}$'),
                            ),
                          ],
                          decoration: const InputDecoration(
                            labelText: "Mobile Number",
                            hintText: "Enter your mobile number",
                          ),
                        ),
                        if (mobileError != null)
                          Padding(
                            padding: const EdgeInsets.only(top: 5, left: 5),
                            child: Text(
                              mobileError!,
                              style: const TextStyle(
                                  color: Colors.red, fontSize: 12),
                            ),
                          ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.edit, color: Colors.deepPurple),
                    onPressed: () {
                      FocusScope.of(context).requestFocus(mobileFocusNode);
                    },
                  )
                ],
              ),
            ),

            // Faculty dropdown
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      isExpanded: true,
                      decoration: const InputDecoration(
                        labelText: "Faculty/Department",
                      ),
                      value: selectedFaculty,
                      hint: const Text("Select your faculty"),
                      items: faculties.map((faculty) {
                        return DropdownMenuItem<String>(
                          value: faculty,
                          child: Text(
                            faculty,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        );
                      }).toList(),
                      onChanged: (value) {
                        setState(() => selectedFaculty = value);
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton(
                    icon: const Icon(Icons.edit, color: Colors.deepPurple),
                    onPressed: () {
                      FocusScope.of(context).unfocus();
                    },
                  )
                ],
              ),
            ),

            const SizedBox(height: 30),

            ElevatedButton(
              onPressed: _saveProfile, // <-- Save to local storage
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.deepPurple,
                padding:
                    const EdgeInsets.symmetric(horizontal: 40, vertical: 12),
              ),
              child: const Text("Save Changes",
                  style: TextStyle(color: Colors.white)),
            ),

            const SizedBox(height: 20),
          ],
        ),
      ),
    );
  }
}
