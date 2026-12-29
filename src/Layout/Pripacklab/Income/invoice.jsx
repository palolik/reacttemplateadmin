import { useParams } from "react-router-dom";
import { base_url } from "../../../config/config";

const Invoice = () => {
  const { orderId } = useParams();
  const token = localStorage.getItem("authToken") || "";
  const tokenParam = token ? `token=${encodeURIComponent(token)}` : "";
  const previewUrl = `${base_url}/invoicepdf/${orderId}?inline=true${tokenParam ? `&${tokenParam}` : ""}`;
  const downloadUrl = `${base_url}/invoicepdf/${orderId}${tokenParam ? `?${tokenParam}` : ""}`;

  return (
    <div className="w-screen h-screen flex flex-col">
      <div className="w-full bg-gray-100 border-b border-gray-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
        <p className="text-sm text-gray-500 font-medium">Invoice Preview</p>
        <a
          href={downloadUrl}
          className="flex items-center gap-2 bg-gray-900 text-white text-sm font-semibold px-5 py-2 rounded-xl hover:bg-gray-700 transition"
        >
          Download PDF
        </a>
      </div>
      <iframe src={previewUrl} title="Invoice" className="flex-1 w-full border-0" />
    </div>
  );
};

export default Invoice;
