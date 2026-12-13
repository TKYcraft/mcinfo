'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

interface Player {
  name: string;
  id: string;
}

interface ServerStatus {
  version: string;
  protocol: number;
  name: string;
  max_players: number;
  online_players: number;
  players: Player[];
}

// useSearchParams() を使う部分は Suspense の中に置く（置かないと next build のプリレンダリングが失敗する）
export default function Page() {
  return (
    <Suspense>
      <ServerStatusPage />
    </Suspense>
  );
}

function ServerStatusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const hostFromQuery = searchParams.get('host');
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null); // 初期値は null
  const [host, setHost] = useState(hostFromQuery || '');  // host
  const [host_form, setHostForm] = useState(host); // フォームの入力値を保持するステート
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');  // エラーメッセージ用のステート

  // サーバーステータスを取得する関数
  const fetchServerStatus = async (host: string) => {
    if (!host) return;  // hostが空の場合はリクエストしない
    try {
      setLoading(true);
      const res = await fetch(`https://chisato.alicey.dev/api/v1/servers/status?host=${host}&order=ask`);
      const data: ServerStatus = await res.json();
      setServerStatus(data);
    } catch (error) {
      console.error('Error fetching server status:', error);
      setServerStatus(null);
    } finally {
      setLoading(false);
    }
  };

  // ホストの検証関数 (正規表現を使って簡単な検証)
  const isValidHost = (host: string) => {
    const regex = /^[a-zA-Z0-9.-]+$/; // 英数字、ドット、ハイフンのみ
    return regex.test(host);
  };

  // ホストが完全に入力されたときに画面遷移
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (host_form && isValidHost(host_form)) {
      setError('');
      setHost(host_form);
      router.push(`?host=${host_form}`);
      fetchServerStatus(host_form);
    } else {
      setError('Invalid host entered. Please check and try again.');
    }
  };

  useEffect(() => {
    if (host) {
      fetchServerStatus(host);
    }
  }, [host]);

  return (
    <div className="h-screen flex items-center justify-center bg-gray-900 py-8">
      <div className="bg-gray-800 text-white p-6 rounded-lg shadow-lg w-full max-w-2xl">
        <h1 className="text-4xl font-semibold text-center mb-8 text-blue-500">Minecraft Server Info</h1>

        {/* フォーム */}
        <form onSubmit={handleSubmit} className="flex items-center space-x-4 mb-8">
          <input
            type="text"
            value={host_form}
            onChange={(e) => setHostForm(e.target.value)}
            placeholder="Enter server host"
            className="w-full p-3 text-lg rounded-md text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 p-3 text-lg rounded-md hover:bg-blue-700 focus:outline-none"
          >
            Submit
          </button>
        </form>

        {/* エラーメッセージ */}
        {error && <div className="text-red-500 text-sm mb-4">{error}</div>}

        {/* サーバーステータス情報 */}
        {loading ? (
          <div className="text-center text-gray-300">Loading...</div>
        ) : (
          serverStatus && (
            <div className="bg-gray-700 p-6 rounded-lg shadow-md">
              {/* サーバー情報 */}
              <h2 className="text-3xl font-semibold text-blue-400">{serverStatus.name}</h2>
              <div className="flex items-center mb-6">
                <img
                  src={`https://chisato.alicey.dev/api/v1/servers/icon?host=${host}`}
                  alt={serverStatus.name}
                  className="w-16 h-16 rounded-full border-4 border-blue-600 mr-6"
                />

                <div className="flex flex-col items-start justify-center">

                  <div className="text-sm text-gray-300 mt-2">
                    <table className="table-auto w-max">
                      <tbody>
                        <tr className="mb-2">
                          <td className="font-medium">Version</td>
                          <td className='px-4'>{serverStatus.version}</td>
                        </tr>
                        <tr className="mb-2">
                          <td className="font-medium">Max Players</td>
                          <td className='px-4'>{serverStatus.max_players}</td>
                        </tr>
                        <tr className="mb-2">
                          <td className="font-medium">Online Players</td>
                          <td className='px-4'>{serverStatus.online_players}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>




                </div>
              </div>

              {/* プレイヤー情報 */}
              <div className="mt-6">
                <h3 className="text-xl font-semibold text-blue-300 mb-4">Online Players</h3>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {serverStatus.players && serverStatus.players.length > 0 ? (
                    serverStatus.players.map((player) => (
                      <div key={player.id} className="flex flex-col items-center bg-gray-600 rounded-lg p-4 text-center">
                        <img
                          src={`https://chisato.alicey.dev/api/v1/texture/face/${player.name}.png?size=64`}
                          alt={player.name}
                          className="w-16 h-16 rounded-full border-2 border-blue-600 mb-2"
                        />
                        <span className="text-sm text-gray-300">{player.name}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 col-span-4">No players online</p>
                  )}
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}