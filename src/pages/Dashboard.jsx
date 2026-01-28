import { useEffect, useState } from "react";
import { useAdminAuth } from "../context/AdminAuthContext";

export default function Dashboard() {
  const { token, setToken } = useAdminAuth();

  const [images, setImages] = useState([]);
  const [title, setTitle] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Fetch images
  useEffect(() => {
    if (!token) return;

    fetch(`${import.meta.env.VITE_API_URL}/images`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then(setImages)
      .catch(() => alert("Failed to load images"));
  }, [token]);

  // 🔹 Upload new image
  const uploadImage = async (e) => {
    e.preventDefault();

    if (!title || !imageFile) {
      alert("Title & image required");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("image", imageFile);

    setLoading(true);

    const res = await fetch(`${import.meta.env.VITE_API_URL}/images`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!res.ok) {
      alert("Upload failed");
      setLoading(false);
      return;
    }

    const newImage = await res.json();
    setImages([newImage, ...images]);

    // reset form
    setTitle("");
    setImageFile(null);
    setLoading(false);
  };

  // 🔹 Update image (title + optional image replace)
  const updateImage = async (img) => {
    const formData = new FormData();
    formData.append("title", img.title);

    if (img.newFile) {
      formData.append("image", img.newFile);
    }

    const res = await fetch(
      `${import.meta.env.VITE_API_URL}/images/${img._id}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    if (!res.ok) {
      alert("Update failed");
      return;
    }

    const updatedImage = await res.json();

    // 🔥 state sync (important)
    setImages(
      images.map((i) =>
        i._id === updatedImage._id ? updatedImage : i
      )
    );

    alert("Image updated");
  };

  // 🔹 Delete image
  const deleteImage = async (id) => {
    await fetch(`${import.meta.env.VITE_API_URL}/images/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    setImages(images.filter((img) => img._id !== id));
  };

  const logout = () => setToken(null);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      {/* Top Bar */}
      <div className="flex justify-between items-center px-8 py-4 border-b border-white/10">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={logout}
          className="text-sm opacity-70 hover:opacity-100"
        >
          Logout
        </button>
      </div>

      <div className="p-8 space-y-10">
        {/* Upload Section */}
        <div className="bg-white/10 p-6 rounded-xl">
          <h2 className="text-lg font-semibold mb-4">
            Upload New Image
          </h2>

          <form
            onSubmit={uploadImage}
            className="flex gap-4 flex-wrap"
          >
            <input
              type="text"
              placeholder="Image title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 min-w-[200px] px-4 py-2 bg-black/40 border border-white/20 rounded"
            />

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              key={imageFile ? imageFile.name : "empty"}
              className="text-sm"
            />

            <button
              disabled={loading}
              className="bg-green-600 px-6 py-2 rounded font-semibold"
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          </form>
        </div>

        {/* Images Grid */}
        <div>
          <h2 className="text-lg font-semibold mb-4">
            Uploaded Images
          </h2>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((img) => (
              <div
                key={img._id}
                className="bg-white/10 rounded-xl p-4 space-y-3"
              >
                <img
                  src={img.imageUrl}
                  className="h-40 w-full object-cover rounded"
                />

                <input
                  value={img.title}
                  onChange={(e) =>
                    setImages(
                      images.map((i) =>
                        i._id === img._id
                          ? { ...i, title: e.target.value }
                          : i
                      )
                    )
                  }
                  className="w-full px-2 py-1 bg-black/40 border border-white/20 rounded"
                />

                {/* Replace Image */}
                <input
                  type="file"
                  accept="image/*"
                  key={img.newFile ? img.newFile.name : "empty"}
                  onChange={(e) =>
                    setImages(
                      images.map((i) =>
                        i._id === img._id
                          ? { ...i, newFile: e.target.files[0] }
                          : i
                      )
                    )
                  }
                  className="text-xs"
                />

                <div className="flex justify-between pt-2">
                  <button
                    onClick={() => updateImage(img)}
                    className="text-blue-400 text-sm"
                  >
                    Save
                  </button>

                  <button
                    onClick={() => deleteImage(img._id)}
                    className="text-red-400 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
