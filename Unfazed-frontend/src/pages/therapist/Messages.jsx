import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../../components/common/Layout";
import ChatWindow from "../../components/chat/ChatWindow";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosInstance";

const STATUS_BADGES = {
  active: "bg-[#E6F4EE] text-[#176044]",
  lead: "bg-[#FDF3E3] text-[#9A5B13]",
  paused: "bg-[#F0F1EE] text-[#5C6660]",
  archived: "bg-[#FDECEC] text-[#9E2A2B]",
};

const Messages = () => {
  const { therapist } = useAuth();
  const [clients, setClients] = useState([]);
  const [selectedClient, setSelectedClient] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileShowChat, setMobileShowChat] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await axiosInstance.get("/clients");
        const list = data.clients || [];
        setClients(list);
      } catch {
        setError("Failed to load clients for messaging.");
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.toLowerCase().includes(q),
    );
  }, [clients, search]);

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setMobileShowChat(true);
  };

  const roomId =
    therapist?.slug && selectedClient?.email
      ? `${therapist.slug}:${selectedClient.email}`
      : "";

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#1E2421]">
              Messages
            </h1>
            <p className="text-sm text-[#5C6660] mt-1">
              Communicate with your clients in real time between sessions.
            </p>
          </div>
          {clients.length > 0 && (
            <p className="text-xs font-medium text-[#5C6660]">
              {clients.length} client{clients.length === 1 ? "" : "s"} available
            </p>
          )}
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-[#FDECEC] border border-[#F5CECE] text-sm text-[#9E2A2B]">
            {error}
          </div>
        )}

        {/* Split Messaging Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-[560px]">
          {/* Left Panel: Searchable Client List */}
          <aside
            className={`lg:col-span-4 rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] flex flex-col overflow-hidden ${
              mobileShowChat ? "hidden lg:flex" : "flex"
            }`}
          >
            <div className="p-4 border-b border-[#E5E7E2]">
              <div className="relative">
                <svg
                  className="w-4 h-4 text-[#5C6660] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search clients..."
                  className="w-full rounded-xl border border-[#E5E7E2] bg-[#F7F7F4]/60 pl-9 pr-3 py-2 text-sm text-[#1E2421] placeholder:text-[#5C6660]/70 focus:bg-white focus:border-[#3F6A5A] focus:ring-2 focus:ring-[#3F6A5A]/15 outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto unfazed-scroll max-h-[500px]">
              {loading ? (
                <div className="p-6 text-center text-sm text-[#5C6660]">
                  <div className="inline-block w-5 h-5 rounded-full border-2 border-[#E5E7E2] border-t-[#1E3A34] animate-spin mb-2" />
                  <p>Loading conversations...</p>
                </div>
              ) : clients.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="w-11 h-11 rounded-full bg-[#EBF1EE] text-[#1E3A34] flex items-center justify-center mx-auto mb-3">
                    <svg
                      className="w-5 h-5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  </div>
                  <p className="text-sm font-semibold text-[#1E2421]">
                    No clients yet
                  </p>
                  <p className="text-xs text-[#5C6660] mt-1 leading-relaxed">
                    Add a client or share your booking link to start messaging.
                  </p>
                  <Link
                    to="/clients"
                    className="inline-block mt-4 bg-[#1E3A34] hover:bg-[#3F6A5A] text-white rounded-xl px-4 py-2 text-xs font-medium transition-colors"
                  >
                    Go to Clients
                  </Link>
                </div>
              ) : filteredClients.length === 0 ? (
                <div className="p-6 text-center text-sm text-[#5C6660]">
                  No clients match &ldquo;{search}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E7E2]">
                  {filteredClients.map((client) => {
                    const isSelected = selectedClient?._id === client._id;
                    return (
                      <li key={client._id}>
                        <button
                          type="button"
                          onClick={() => handleSelectClient(client)}
                          className={`w-full text-left px-4 py-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                            isSelected ? "bg-[#EBF1EE]" : "hover:bg-[#F7F7F4]"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                              isSelected
                                ? "bg-[#1E3A34] text-white"
                                : "bg-[#F0F1EE] text-[#1E3A34]"
                            }`}
                          >
                            {client.name?.charAt(0)?.toUpperCase() || "C"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-[#1E2421] truncate">
                                {client.name}
                              </p>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-medium capitalize shrink-0 ${
                                  STATUS_BADGES[client.status] ||
                                  STATUS_BADGES.active
                                }`}
                              >
                                {client.status}
                              </span>
                            </div>
                            <p className="text-xs text-[#5C6660] truncate mt-0.5">
                              {client.email}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>

          {/* Right Panel: Active ChatWindow or Empty State */}
          <section
            className={`lg:col-span-8 flex flex-col ${
              mobileShowChat ? "flex" : "hidden lg:flex"
            }`}
          >
            {selectedClient && roomId ? (
              <div className="flex flex-col h-full gap-3">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="lg:hidden self-start inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A34] hover:text-[#3F6A5A] cursor-pointer"
                >
                  <svg
                    className="w-4 h-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="19" y1="12" x2="5" y2="12" />
                    <polyline points="12 19 5 12 12 5" />
                  </svg>
                  All clients
                </button>
                <ChatWindow
                  key={roomId}
                  roomId={roomId}
                  senderRole="therapist"
                  senderName={therapist.name}
                  title={selectedClient.name}
                  subtitle={selectedClient.email}
                  heightClass="h-[430px]"
                  className="flex-1"
                />
              </div>
            ) : (
              <div className="flex-1 rounded-2xl border border-[#E5E7E2] bg-white shadow-[0_1px_2px_rgba(30,36,33,0.04)] flex flex-col items-center justify-center text-center p-10 min-h-[420px]">
                <div className="w-14 h-14 rounded-2xl bg-[#EBF1EE] text-[#1E3A34] flex items-center justify-center mb-4">
                  <svg
                    className="w-7 h-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <h2 className="font-serif text-xl font-semibold text-[#1E2421]">
                  {clients.length === 0
                    ? "Your inbox is quiet"
                    : "Select a client to start chatting"}
                </h2>
                <p className="text-sm text-[#5C6660] mt-1.5 max-w-sm leading-relaxed">
                  {clients.length === 0
                    ? "Once clients join your practice, their direct conversations will appear here."
                    : "Choose someone from the client list on the left to view conversation history and send live messages."}
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
};

export default Messages;
