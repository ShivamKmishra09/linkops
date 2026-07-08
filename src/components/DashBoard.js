import React, { useEffect, useMemo, useState } from "react";
import { useTable } from "react-table";
import { IoCopy, IoSearch } from "react-icons/io5";
import { useMediaQuery } from "react-responsive";

const Dashboard = () => {
  const isMobile = useMediaQuery({ query: "(max-width: 760px)" });
  const [urls, setUrls] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      const storedUrls = JSON.parse(localStorage.getItem("urls")) || [];
      setUrls(storedUrls);
    }, 200);

    return () => clearInterval(interval);
  }, []);

  const highlightText = (text, query) => {
    if (!query) return text;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <span key={index} className="highlight-match">
              {part}
            </span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  const dashboardColumns = useMemo(
    () => [
      {
        Header: "Short Link",
        accessor: "shortUrl",
        Cell: ({ cell: { value } }) => (
          <a href={value} target="_blank" rel="noopener noreferrer">
            {highlightText(value, searchQuery)}
          </a>
        ),
      },
      {
        Header: "Source URL",
        accessor: "longUrl",
        Cell: ({ cell: { value } }) => (
          <a href={value} target="_blank" rel="noopener noreferrer">
            {highlightText(value, searchQuery)}
          </a>
        ),
      },
      ...(!isMobile
        ? [
            {
              Header: "Usage",
              accessor: "clicks",
              Cell: () => "-",
            },
          ]
        : []),
    ],
    [isMobile, searchQuery]
  );

  const filteredData = useMemo(
    () =>
      urls.filter(
        (url) =>
          url.shortUrl.toLowerCase().includes(searchQuery.toLowerCase()) ||
          url.longUrl.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [urls, searchQuery]
  );

  const { getTableProps, getTableBodyProps, headerGroups, rows, prepareRow } =
    useTable({ columns: dashboardColumns, data: filteredData });

  function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
  }

  return (
    <section className="public-demo">
      <div className="demo-header">
        <div>
          <span className="section-label">Local preview</span>
          <h2>Your recent short links</h2>
        </div>
        <div className="demo-search">
          <IoSearch />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recent links"
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="demo-empty">
          <strong>No preview links yet</strong>
          <span>Paste a URL above to see how shared links are tracked.</span>
        </div>
      ) : (
        <div className="demo-table-wrap">
          <table {...getTableProps()} className="public-link-table">
            <thead>
              {headerGroups.map((headerGroup) => (
                <tr {...headerGroup.getHeaderGroupProps()}>
                  {headerGroup.headers.map((column) => (
                    <th {...column.getHeaderProps()}>{column.render("Header")}</th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody {...getTableBodyProps()}>
              {rows.map((row) => {
                prepareRow(row);
                return (
                  <tr {...row.getRowProps()}>
                    {row.cells.map((cell) => (
                      <td {...cell.getCellProps()}>
                        {cell.column.id === "shortUrl" ||
                        cell.column.id === "longUrl" ? (
                          <div className="link-copy-cell">
                            {cell.render("Cell")}
                            <button
                              type="button"
                              onClick={() => copyToClipboard(cell.value)}
                              title="Copy link"
                            >
                              <IoCopy />
                            </button>
                          </div>
                        ) : (
                          cell.render("Cell")
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default Dashboard;
