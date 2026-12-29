import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {base_url} from "../../../config/config";
const AddSocial = () => {
  const [ima, setIma] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);

  useEffect(() => {
    fetch(`${base_url}/socialmedia`)
      .then((res) => res.json())
      .then((data) => setIma(Array.isArray(data) ? data : []))
      .catch((error) => console.error("Error fetching social links:", error));
  }, []);

  const handleDelete = (_id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
    }).then((result) => {
      if (result.isConfirmed) {
        fetch(`${base_url}/delsocial/${_id}`, { method: "DELETE" })
          .then((res) => res.json())
          .then((data) => {
            if (data.deletedCount > 0) {
              Swal.fire("Deleted!", "The social link has been deleted.", "success");
              setIma((prev) => prev.filter((s) => s._id !== _id));
            }
          })
          .catch((error) => console.error("Error deleting social link:", error));
      }
    });
  };

  const handleAddPost = async (event) => {
    event.preventDefault();
    const form = event.target;
    const postData = {
      footerimglink: form.footerimglink.value.trim(),
      sociallink: form.sociallink.value.trim(),
      sideimglink: form.sideimglink.value.trim(),
    };

    try {
      const response = await fetch(`${base_url}/addsocialmedia`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(postData),
      });
      const data = await response.json();
      if (data.insertedId) {
        Swal.fire("New Social Media Added!", "Successfully added.", "success");
        form.reset();
        setShowForm(false);
        setIma((prev) => [...prev, { ...postData, _id: data.insertedId }]);
      } else {
        Swal.fire("Error!", data.message || "Failed to add social media.", "error");
      }
    } catch (error) {
      console.error("Error adding social media:", error);
      Swal.fire("Error!", "Unexpected error occurred.", "error");
    }
  };

  const handleEditPost = async (event) => {
    event.preventDefault();
    if (!editItem) return;
    const form = event.target;
    const updatedData = {
      footerimglink: form.footerimglink.value.trim(),
      sociallink: form.sociallink.value.trim(),
      sideimglink: form.sideimglink.value.trim(),
    };

    try {
      const response = await fetch(`${base_url}/editsocial/${editItem._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });
      const data = await response.json();
      if (response.ok && data.updatedSocial) {
        Swal.fire("Updated!", "Social media link updated successfully.", "success");
        setIma((prev) => prev.map((s) => (s._id === editItem._id ? { ...s, ...data.updatedSocial } : s)));
        setEditItem(null);
      } else {
        Swal.fire("Error!", data.message || "Failed to update social media.", "error");
      }
    } catch (error) {
      console.error("Error updating social media:", error);
      Swal.fire("Error!", "Unexpected error occurred.", "error");
    }
  };

  return (
    <div className="w-full">
      <div className='hdr'>Social Media Links</div>

      <div className="relative px-6 py-4">
        <div className="flex justify-end items-center mb-4">
          <button
            onClick={() => setShowForm(true)}
            className="smbut"
          >
            + Add New Social Media
          </button>
        </div>

        {/* ===== SOCIAL MEDIA TABLE ===== */}
        <div className="ptable-wrap">
          <table className="ptable">
            <thead>
              <tr>
                <th>Image</th>
                <th>Side Image Link</th>
                <th>Social Media Link</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ima.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-gray-400 dark:text-slate-400">
                    No social media links added yet.
                  </td>
                </tr>
              ) : (
                ima.map((social) => (
                  <tr key={social._id} className="border-b">
                    <td className="align-middle">
                      <img
                        src={social.footerimglink}
                        alt="Social"
                        className="w-10 h-10 object-cover rounded-full mx-auto"
                      />
                    </td>
                    <td className="align-middle truncate max-w-xs">{social.sideimglink}</td>
                    <td className="align-middle truncate max-w-xs">{social.sociallink}</td>
                    <td className="align-middle">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditItem(social)}
                          className="btn btn-xs btn-ghost border border-gray-200 dark:border-slate-700"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(social._id)}
                          className="btn btn-xs btn-error text-white"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ===== ADD MODAL ===== */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl p-6 w-full max-w-md relative">
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-3 right-3 text-gray-500 dark:text-slate-400 hover:text-red-500 text-xl"
                aria-label="Close modal"
              >
                ✕
              </button>
              <h3 className="text-xl font-semibold mb-4 text-center text-gray-800 dark:text-slate-100">
                Add New Social Media
              </h3>
              <form onSubmit={handleAddPost} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Footer Icon URL</span>
                  <input
                    name="footerimglink"
                    type="url"
                    placeholder="https://example.com/icon.png"
                    className="priinput"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Social Profile URL</span>
                  <input
                    name="sociallink"
                    type="url"
                    placeholder="https://facebook.com/yourpage"
                    className="priinput"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Floating Sidebar Icon URL</span>
                  <input
                    name="sideimglink"
                    type="url"
                    placeholder="https://example.com/side-icon.png"
                    className="priinput"
                    required
                  />
                </label>
                <button type="submit" className="pributton mt-1">
                  Add Social Media
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ===== EDIT MODAL ===== */}
        {editItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl p-6 w-full max-w-md relative">
              <button
                onClick={() => setEditItem(null)}
                className="absolute top-3 right-3 text-gray-500 dark:text-slate-400 hover:text-red-500 text-xl"
                aria-label="Close modal"
              >
                ✕
              </button>
              <h3 className="text-xl font-semibold mb-4 text-center text-gray-800 dark:text-slate-100">
                Edit Social Media
              </h3>
              <form onSubmit={handleEditPost} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Footer Icon URL</span>
                  <input
                    name="footerimglink"
                    type="url"
                    defaultValue={editItem.footerimglink}
                    className="priinput"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Social Profile URL</span>
                  <input
                    name="sociallink"
                    type="url"
                    defaultValue={editItem.sociallink}
                    className="priinput"
                    required
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm text-gray-600 dark:text-slate-300">
                  <span>Floating Sidebar Icon URL</span>
                  <input
                    name="sideimglink"
                    type="url"
                    defaultValue={editItem.sideimglink}
                    className="priinput"
                    required
                  />
                </label>
                <button type="submit" className="pributton mt-1">
                  Update Social Media
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddSocial;
