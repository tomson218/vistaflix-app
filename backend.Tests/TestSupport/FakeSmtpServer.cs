using System.Net;
using System.Net.Sockets;
using System.Text;

namespace backend.Tests.TestSupport
{
    /// <summary>
    /// A tiny SMTP server on a free local port that accepts one e-mail and keeps its raw text, so the tests can check
    /// what <see cref="backend.Services.Email.SmtpEmailSender"/> really sends. No TLS and no login, like Mailpit.
    /// </summary>
    public sealed class FakeSmtpServer : IAsyncDisposable
    {
        private const string EndOfData = "\r\n.\r\n";

        private readonly TcpListener listener = new(IPAddress.Loopback, port: 0);
        private readonly Task<string> receiving;

        public FakeSmtpServer()
        {
            listener.Start();
            receiving = ReceiveOneMessageAsync();
        }

        public int Port => ((IPEndPoint)listener.LocalEndpoint).Port;

        /// <summary>The DATA of the e-mail: headers and body as sent over the wire.</summary>
        public Task<string> ReceivedMessage => receiving;

        public ValueTask DisposeAsync()
        {
            listener.Stop();
            return ValueTask.CompletedTask;
        }

        private async Task<string> ReceiveOneMessageAsync()
        {
            using var client = await listener.AcceptTcpClientAsync();
            await using var stream = client.GetStream();
            using var reader = new StreamReader(stream, Encoding.ASCII);
            await using var writer = new StreamWriter(stream, Encoding.ASCII) { NewLine = "\r\n", AutoFlush = true };

            await writer.WriteLineAsync("220 localhost ESMTP fake");
            var message = new StringBuilder();

            while (await reader.ReadLineAsync() is { } command)
            {
                var verb = command.Split(' ')[0].ToUpperInvariant();

                switch (verb)
                {
                    case "EHLO":
                        await writer.WriteLineAsync("250 localhost");
                        break;
                    case "DATA":
                        await writer.WriteLineAsync("354 End data with <CR><LF>.<CR><LF>");
                        await ReadDataAsync(reader, message);
                        await writer.WriteLineAsync("250 OK: queued");
                        break;
                    case "QUIT":
                        await writer.WriteLineAsync("221 Bye");
                        return message.ToString();
                    default:
                        // MAIL FROM, RCPT TO, RSET, NOOP: accept everything.
                        await writer.WriteLineAsync("250 OK");
                        break;
                }
            }

            return message.ToString();
        }

        private static async Task ReadDataAsync(StreamReader reader, StringBuilder message)
        {
            while (await reader.ReadLineAsync() is { } line)
            {
                message.Append(line).Append("\r\n");

                if (message.ToString().EndsWith(EndOfData, StringComparison.Ordinal) || line == ".")
                    return;
            }
        }
    }
}
