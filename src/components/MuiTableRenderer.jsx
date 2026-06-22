import React from 'react';
import parse, { domToReact } from 'html-react-parser';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

export default function MuiTableRenderer({ htmlContent }) {
  const options = {
    replace: (domNode) => {
      // Look for the table tag
      if (domNode.name === 'table') {
        return (
          <TableContainer component={Paper} sx={{ my: 4 }}>
            <Table sx={{ minWidth: 300 }} aria-label="blog table">
              {domToReact(domNode.children, options)}
            </Table>
          </TableContainer>
        );
      }
      
      if (domNode.name === 'thead') {
        return <TableHead>{domToReact(domNode.children, options)}</TableHead>;
      }
      
      if (domNode.name === 'tbody') {
        return <TableBody>{domToReact(domNode.children, options)}</TableBody>;
      }
      
      if (domNode.name === 'tr') {
        return <TableRow sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>{domToReact(domNode.children, options)}</TableRow>;
      }
      
      if (domNode.name === 'th') {
        return (
          <TableCell component="th" sx={{ fontWeight: 'bold' }}>
            {domToReact(domNode.children, options)}
          </TableCell>
        );
      }
      
      if (domNode.name === 'td') {
        return <TableCell>{domToReact(domNode.children, options)}</TableCell>;
      }
    }
  };

  return <>{parse(htmlContent || "", options)}</>;
}
